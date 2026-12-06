"use client"

import { useCallback, useEffect, useState } from "react"
import { telefoneComPais, telefoneValido } from "@/lib/telefone-pais"
import { PAISES, salvarLogin, lerLogin, esquecerLogin } from "@/components/jornada/login-comum"

/** Chance extra configurada no painel (tabela jornada_extras). */
const SLUG = "pre-clase"
/** YouTube da Clase 1: o mesmo link serve para ativar o lembrete e para assistir ao vivo. */
const LINK_CLASE_1 = "https://youtube.com/live/SLlCWOuDYvM"

type Extra = {
  slug: string
  titulo: string
  libera_em: string
  fecha_em: string | null
  status: "bloqueada" | "pendente" | "ganho" | "perdido" | "fechada"
  restantes: number
}
type Estado = { ok: boolean; erro?: string; agora?: string; nome?: string | null; telefone?: string | null; extra?: Extra; restantes?: number; existe?: boolean }

const api = {
  estado: (): Promise<Estado> => fetch(`/api/jornada?extra=${SLUG}`, { cache: "no-store" }).then((r) => r.json()),
  acao: (corpo: Record<string, unknown>): Promise<Estado> =>
    fetch("/api/jornada", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) }).then((r) => r.json()),
}

const verde = "#00D084"
const botao =
  "flex h-12 w-full items-center justify-center rounded-xl bg-[#00D084] text-[15px] font-bold text-black transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
const campo =
  "h-12 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-base text-white outline-none transition placeholder:text-white/35 focus:border-[#00D084]"

export function ChanceApp() {
  const [tela, setTela] = useState<"carregando" | "login" | "painel" | "erro">("carregando")
  const [estado, setEstado] = useState<Estado | null>(null)
  const [offset, setOffset] = useState(0)

  const aplicar = useCallback((e: Estado) => {
    if (e.agora) setOffset(new Date(e.agora).getTime() - Date.now())
    if (e.telefone) salvarLogin(e.telefone, e.nome)
    setEstado(e)
    setTela("painel")
  }, [])

  const carregar = useCallback(async () => {
    try {
      const e = await api.estado()
      if (e.ok) return aplicar(e)
      // Cookie perdido (aba anônima, navegador de app): entra de novo com o número guardado no aparelho
      const salvo = lerLogin()
      if (e.erro === "sem_login" && salvo) {
        const r = await api.acao({ acao: "entrar", telefono: salvo.tel, nombre: salvo.nome ?? "" }).catch(() => null)
        if (r?.ok) {
          const e2 = await api.estado()
          if (e2.ok) return aplicar(e2)
        }
      }
      setTela(e.erro === "sem_login" ? "login" : "erro")
    } catch {
      setTela("erro")
    }
  }, [aplicar])

  useEffect(() => {
    void carregar()
  }, [carregar])

  return (
    <main className="flex min-h-[100svh] flex-col items-center bg-[#0e0f0e] px-6 py-12 text-white sm:py-16">
      <div className="w-full max-w-[24rem]">
        <p className="text-center text-[12px] font-semibold uppercase tracking-[0.18em] text-white/50">La Semana del Inversionista</p>
        <h1 className="mt-3 text-center text-[28px] font-bold leading-tight">
          Chance <span style={{ color: verde }}>extra</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[21rem] text-center text-[15px] leading-6 text-white/70">
          Sumá una chance más para el sorteo de la cuenta con <b className="text-white">25.000 USD</b>, antes de la primera clase.
        </p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          {tela === "carregando" && <p className="py-6 text-center text-sm text-white/50">Cargando…</p>}
          {tela === "erro" && (
            <div className="py-2 text-center">
              <p className="text-[15px] text-white/80">No pudimos cargar ahora.</p>
              <button onClick={() => { setTela("carregando"); void carregar() }} className={`${botao} mt-4`}>Reintentar</button>
            </div>
          )}
          {tela === "login" && <Login aoEntrar={async () => { await carregar() }} />}
          {tela === "painel" && estado?.extra && (
            <Palavra
              estado={estado}
              offset={offset}
              aoAtualizar={aplicar}
              recarregar={carregar}
              aoSair={async () => {
                esquecerLogin()
                await api.acao({ acao: "salir" }).catch(() => {})
                setEstado(null)
                setTela("login")
              }}
            />
          )}
        </div>
      </div>
    </main>
  )
}

/* ───────────── login (mesma regra da /jornada: WhatsApp + nombre) ───────────── */
function Login({ aoEntrar }: { aoEntrar: () => Promise<void> }) {
  const [pais, setPais] = useState(PAISES[0])
  const [numero, setNumero] = useState("")
  const [nome, setNome] = useState("")
  const [travado, setTravado] = useState(false)
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    fetch("/api/get-country")
      .then((r) => r.json())
      .then((d) => {
        const p = PAISES.find((c) => c.code === d.country)
        if (p) setPais(p)
      })
      .catch(() => {})
  }, [])

  // Número que já entrou antes: o nombre vem preenchido e travado (igual à /jornada)
  useEffect(() => {
    const tel = telefoneComPais(numero, { nome: pais.name, ddi: pais.dial })
    if (!telefoneValido(tel)) {
      if (travado) {
        setTravado(false)
        setNome("")
      }
      return
    }
    let vivo = true
    const t = setTimeout(async () => {
      try {
        const r = await api.acao({ acao: "consultar", telefono: tel })
        if (!vivo) return
        if (r.ok && r.existe) {
          setNome(r.nome || "")
          setTravado(!!r.nome)
        } else if (travado) {
          setTravado(false)
          setNome("")
        }
      } catch {}
    }, 400)
    return () => {
      vivo = false
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numero, pais])

  const entrar = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErro("")
    const tel = telefoneComPais(numero, { nome: pais.name, ddi: pais.dial })
    if (!telefoneValido(tel)) return setErro("Revisá tu número de WhatsApp")
    if (nome.trim().length < 2) return setErro("Escribí tu nombre")
    setEnviando(true)
    try {
      const r = await api.acao({ acao: "entrar", telefono: tel, nombre: nome.trim() })
      if (r.ok) await aoEntrar()
      else setErro(r.erro === "telefone_invalido" ? "Revisá tu número de WhatsApp" : "No pudimos entrar ahora. Probá de nuevo.")
    } catch {
      setErro("No pudimos entrar ahora. Probá de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={entrar}>
      <p className="text-center text-[15px] text-white/80">Ingresá con tu <b className="text-white">WhatsApp</b> y tu <b className="text-white">nombre</b>.</p>
      <div className="mt-5 flex gap-2">
        <label className="sr-only" htmlFor="cx-pais">País</label>
        <div className="relative shrink-0">
          <select
            id="cx-pais"
            value={pais.code}
            onChange={(e) => setPais(PAISES.find((p) => p.code === e.target.value) ?? PAISES[0])}
            className="h-12 appearance-none rounded-xl border border-white/15 bg-white/[0.04] pl-3 pr-8 text-base text-white outline-none focus:border-[#00D084]"
          >
            {PAISES.map((p) => (
              <option key={p.code} value={p.code} className="bg-[#161616]">
                {p.flag} {p.dial}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-white/50">▼</span>
        </div>
        <label className="sr-only" htmlFor="cx-tel">WhatsApp</label>
        <input
          id="cx-tel"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={numero}
          onChange={(e) => {
            setNumero(e.target.value.replace(/[^\d\s]/g, ""))
            if (erro) setErro("")
          }}
          placeholder={pais.placeholder}
          className={`${campo} min-w-0 flex-1`}
        />
      </div>
      <label className="sr-only" htmlFor="cx-nome">Nombre</label>
      <input
        id="cx-nome"
        type="text"
        autoComplete="given-name"
        maxLength={80}
        value={nome}
        readOnly={travado}
        onChange={(e) => {
          if (travado) return
          setNome(e.target.value)
          if (erro) setErro("")
        }}
        placeholder="Tu nombre"
        className={`${campo} mt-3 ${travado ? "cursor-not-allowed border-[#00D084]/50 text-white/80" : ""}`}
      />
      {travado && <p className="mt-2 text-xs text-[#00D084]">Ya estás registrado con este número.</p>}
      {erro && <p className="mt-3 text-sm text-[#FFC83D]">{erro}</p>}
      <button type="submit" disabled={enviando} className={`${botao} mt-5`}>{enviando ? "Entrando…" : "Entrar"}</button>
    </form>
  )
}

/* ───────────── palavra-chave ───────────── */
function useAgora(offset: number) {
  const [agora, setAgora] = useState(() => Date.now() + offset)
  useEffect(() => {
    setAgora(Date.now() + offset)
    const t = setInterval(() => setAgora(Date.now() + offset), 1000)
    return () => clearInterval(t)
  }, [offset])
  return agora
}

/** "hoy a las 20:00 h" / "mañana a las 20:00 h", no fuso do aparelho. */
function quando(t: number, agora: number) {
  const dia = (x: number) => new Date(x).toDateString()
  const hora = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(t)
  if (dia(t) === dia(agora)) return `hoy a las ${hora} h`
  if (dia(t) === dia(agora + 86_400_000)) return `mañana a las ${hora} h`
  return `el ${new Intl.DateTimeFormat("es", { day: "2-digit", month: "2-digit" }).format(t)} a las ${hora} h`
}

const dois = (n: number) => String(Math.max(0, n)).padStart(2, "0")

function Palavra({
  estado,
  offset,
  aoAtualizar,
  recarregar,
  aoSair,
}: {
  estado: Estado
  offset: number
  aoAtualizar: (e: Estado) => void
  recarregar: () => Promise<void>
  aoSair: () => void
}) {
  const x = estado.extra!
  const agora = useAgora(offset)
  const libera = new Date(x.libera_em).getTime()
  const bloqueada = x.status === "bloqueada" && agora < libera
  const [palavra, setPalavra] = useState("")
  const [aviso, setAviso] = useState("")
  const [enviando, setEnviando] = useState(false)
  const nome = (estado.nome ?? "").trim().split(/\s+/)[0]

  // Chegou a hora: atualiza o estado (o campo aparece sozinho)
  useEffect(() => {
    if (x.status === "bloqueada" && agora >= libera) void recarregar()
  }, [agora, libera, x.status, recarregar])

  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!palavra.trim() || enviando) return
    setAviso("")
    setEnviando(true)
    try {
      const r = await api.acao({ acao: "extra", slug: SLUG, valor: palavra })
      if (r.extra) aoAtualizar({ ...estado, ...r, ok: true })
      if (!r.ok) {
        if (r.erro === "tente_de_novo")
          setAviso(typeof r.restantes === "number" ? `Palabra incorrecta. Te ${r.restantes === 1 ? "queda 1 intento" : `quedan ${r.restantes} intentos`}.` : "Revisá la palabra y probá de nuevo.")
        else if (r.erro === "bloqueada") setAviso("La palabra clave todavía no se liberó.")
        else if (r.erro === "fechada") void recarregar()
        else if (r.erro !== "sem_tentativas") setAviso("No pudimos registrar ahora. Probá de nuevo.")
      }
    } catch {
      setAviso("No pudimos registrar ahora. Probá de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  const s = Math.max(0, Math.floor((libera - agora) / 1000))

  return (
    <div>
      {nome && <p className="text-center text-[17px] font-semibold">¡Hola, {nome}! 👋</p>}

      {bloqueada && (
        <div className="mt-4 text-center">
          <p className="text-[15px] leading-6 text-white/75">
            La palabra clave se envía <b className="text-white">{quando(libera, agora)}</b> en el grupo de WhatsApp.
          </p>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Se libera en</p>
          <p className="mt-1 text-[32px] font-bold tabular-nums" style={{ color: verde }}>
            {dois(Math.floor(s / 3600))}:{dois(Math.floor((s % 3600) / 60))}:{dois(s % 60)}
          </p>
          <p className="mt-4 text-[13px] text-white/50">Ya estás adentro: volvé a esta página cuando se libere la palabra.</p>
        </div>
      )}

      {!bloqueada && x.status !== "ganho" && x.status !== "perdido" && x.status !== "fechada" && (
        <form onSubmit={enviar} className="mt-4">
          <p className="text-center text-[15px] leading-6 text-white/75">Escribí la palabra clave que enviamos en el grupo. Tenés hasta 3 intentos.</p>
          <label className="sr-only" htmlFor="cx-palavra">Palabra clave</label>
          <input
            id="cx-palavra"
            value={palavra}
            onChange={(e) => {
              setPalavra(e.target.value)
              if (aviso) setAviso("")
            }}
            placeholder="Palabra clave"
            autoComplete="off"
            autoCapitalize="characters"
            className={`${campo} mt-5 text-center uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal`}
          />
          {aviso && <p className="mt-3 text-center text-sm text-[#FFC83D]">{aviso}</p>}
          <button type="submit" disabled={enviando} className={`${botao} mt-4`}>{enviando ? "Enviando…" : "Confirmar"}</button>
        </form>
      )}

      {x.status === "ganho" && (
        <div className="mt-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#00D084]/15 text-2xl" style={{ color: verde }}>✓</div>
          <p className="mt-4 text-[18px] font-bold">¡Listo! Sumaste 1 chance extra</p>
          <p className="mt-2 text-[15px] leading-6 text-white/70">
            Ya estás participando del sorteo de la cuenta con 25.000 USD. Mañana empieza la <b className="text-white">Clase 1</b> (20:00 h UY/AR/CL · 18:00 h Miami): ahí vas a poder sumar más chances.
          </p>
          <a href={LINK_CLASE_1} target="_blank" rel="noreferrer" className={`${botao} mt-5 gap-2`}>
            🔔 Activar notificación de la Clase 1
          </a>
          <p className="mt-2 text-[12px] text-white/45">Se abre YouTube: tocá &quot;Notificarme&quot; para que te avise cuando empiece.</p>
        </div>
      )}

      {x.status === "perdido" && (
        <p className="mt-4 text-center text-[15px] leading-6 text-white/70">
          Usaste tus 3 intentos. Esta chance se perdió, pero mañana, en la <b className="text-white">Clase 1</b> (20:00 h UY/AR/CL · 18:00 h Miami), vas a poder sumar más.
        </p>
      )}

      {x.status === "fechada" && (
        <p className="mt-4 text-center text-[15px] leading-6 text-white/70">Esta chance extra ya cerró. Seguí sumando chances en las clases.</p>
      )}

      <button onClick={aoSair} className="mx-auto mt-6 block text-[12px] text-white/40 underline-offset-2 hover:underline">
        ¿No sos vos? Salir
      </button>
    </div>
  )
}

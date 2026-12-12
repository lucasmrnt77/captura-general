"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Pixel, type Sprite, type Tom } from "./pixel"
import { telefoneComPais, telefoneValido } from "@/lib/telefone-pais"
import { criarDemo, type Api } from "./demo"
import type { Aula, Estado, Evento, StatusEtapa } from "./tipos"
import { PAISES, salvarLogin, lerLogin, esquecerLogin } from "./login-comum"
import { AJUDA } from "@/components/clases/conteudo"

/* ───────────────────────── API real (/api/jornada) ───────────────────────── */
const apiReal: Api = {
  async estado() {
    const r = await fetch("/api/jornada", { cache: "no-store" })
    return r.json()
  },
  async acao(corpo) {
    const r = await fetch("/api/jornada", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) })
    return r.json()
  },
}

/* ───────────────────────── som 8 bits (Web Audio, sem arquivos) ───────────────────────── */
let audioCtx: AudioContext | null = null
function tocar(notas: [number, number][], tipo: OscillatorType = "square") {
  try {
    audioCtx = audioCtx ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    let t = audioCtx.currentTime
    for (const [freq, dur] of notas) {
      const o = audioCtx.createOscillator()
      const g = audioCtx.createGain()
      o.type = tipo
      o.frequency.value = freq
      g.gain.setValueAtTime(0.06, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g).connect(audioCtx.destination)
      o.start(t)
      o.stop(t + dur)
      t += dur * 0.9
    }
  } catch {
    /* sem áudio: segue sem som */
  }
}
const SOM = {
  moeda: () => tocar([[988, 0.08], [1319, 0.32]]),
  fase: () => tocar([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.18], [784, 0.1], [1047, 0.4]]),
  tesouro: () => tocar([[392, 0.12], [523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.12], [1319, 0.12], [1568, 0.5]]),
  toque: () => tocar([[660, 0.05]]),
}

/* ───────────────────────── helpers ───────────────────────── */
const ROTULOS_ETAPA: { sprite: Sprite; nome: string }[] = [
  { sprite: "chave", nome: "PALABRA CLAVE" },
  { sprite: "bloco", nome: "DESAFIO" },
  { sprite: "sino", nome: "AVISO" },
]
const tomDo = (s: StatusEtapa): Tom => (s === "ganho" ? "verde" : s === "perdido" ? "vermelho" : "cinza")
const faseFeita = (a: Aula) => a.etapas.every((e) => e.status !== "pendente")
const pontosDa = (a: Aula) => a.etapas.reduce((s, e) => s + (e.status === "ganho" ? e.pontos ?? 1 : 0), 0)
const maximoDa = (a: Aula) => a.etapas.reduce((s, e) => s + (e.pontos ?? 1), 0)
const dois = (n: number) => String(Math.max(0, n)).padStart(2, "0")
const relogio = (ms: number) => {
  const s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const hms = `${dois(h)}:${dois(Math.floor((s % 3600) / 60))}:${dois(s % 60)}`
  return d > 0 ? `${d}D ${hms}` : h > 0 ? hms : `${dois(Math.floor(s / 60))}:${dois(s % 60)}`
}
const MIN_SOCIAL = 30 // abaixo disso o contador não aparece (número baixo não convence)
const PREMIO_PADRAO = "La cuenta con 25.000 USD"
const LINK_JORNADA = "https://eventogeneral.metodoconsistente.com/jornada"

type Celebracao = { tipo: "punto"; n: number } | { tipo: "fase"; aula: number; pontos: number; max: number } | { tipo: "final"; pontos: number; total: number }

/* ═════════════════════════════════════════ APP ═════════════════════════════════════════ */
export function JornadaApp() {
  const [api, setApi] = useState<Api | null>(null)
  const [tela, setTela] = useState<"carregando" | "login" | "perfil" | "painel" | "erro">("carregando")
  const [estado, setEstado] = useState<Estado | null>(null)
  const [fila, setFila] = useState<Celebracao[]>([])
  const [mudo, setMudo] = useState(false)
  const [offset, setOffset] = useState(0) // relógio do servidor - relógio do aparelho
  const mudoRef = useRef(false)
  mudoRef.current = mudo

  const aplicar = useCallback((e: Estado) => {
    if (e.agora) setOffset(new Date(e.agora).getTime() - Date.now())
    if (e.telefone) salvarLogin(e.telefone, e.nome)
    setEstado(e)
    setTela("painel") // idade/gênero não são mais pedidos: só nombre + WhatsApp
  }, [])

  // começo: demo (?demo=1) ou cookie de login
  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get("demo") === "1"
    const a = demo ? criarDemo() : apiReal
    setApi(a)
    try {
      setMudo(localStorage.getItem("jornada_mudo") === "1")
    } catch {}
    a.estado()
      .then(async (e) => {
        if (e.ok) return aplicar(e)
        // Cookie perdido (aba anônima, navegador de app, bloqueio): entra de novo com o número guardado no aparelho
        const salvo = demo ? null : lerLogin()
        if (e.erro === "sem_login" && salvo) {
          const r = await a.acao({ acao: "entrar", telefono: salvo.tel, nombre: salvo.nome ?? "" }).catch(() => null)
          if (r?.ok) return aplicar(r)
        }
        setTela(e.erro === "sem_login" ? "login" : "erro")
      })
      .catch(() => setTela("erro"))
  }, [aplicar])

  const alternarSom = () => {
    const novo = !mudo
    setMudo(novo)
    try {
      localStorage.setItem("jornada_mudo", novo ? "1" : "0")
    } catch {}
  }

  // depois de uma etapa: animações em sequência (+1 punto → fase → tesouro)
  const depoisDaEtapa = useCallback(
    (antes: Estado | null, depois: Estado) => {
      const fx: Celebracao[] = []
      if (depois.acao?.ponto) fx.push({ tipo: "punto", n: depois.acao.pontos ?? 1 })
      const aulaN = depois.acao?.aula
      const a0 = antes?.aulas?.find((a) => a.aula === aulaN)
      const a1 = depois.aulas?.find((a) => a.aula === aulaN)
      if (a0 && a1 && !faseFeita(a0) && faseFeita(a1)) {
        fx.push(a1.aula === 4 ? { tipo: "final", pontos: depois.pontos ?? 0, total: depois.total ?? 12 } : { tipo: "fase", aula: a1.aula, pontos: pontosDa(a1), max: maximoDa(a1) })
      }
      if (fx.length) setFila((f) => [...f, ...fx])
    },
    [],
  )

  useEffect(() => {
    const c = fila[0]
    if (!c || mudoRef.current) return
    if (c.tipo === "punto") SOM.moeda()
    else if (c.tipo === "fase") SOM.fase()
    else SOM.tesouro()
  }, [fila])

  if (!api || tela === "carregando") return <Fundo><Carregando /></Fundo>
  if (tela === "erro")
    return (
      <Fundo>
        <Caixa>
          <p className="font-pixel text-center text-xs leading-6 text-[#FFC83D]">CONEXION PERDIDA</p>
          <p className="mt-4 text-center text-zinc-300">No pudimos cargar tu tablero. Probá de nuevo en unos segundos.</p>
          <BotaoArcade onClick={() => window.location.reload()} className="mt-6">↻ REINTENTAR</BotaoArcade>
        </Caixa>
      </Fundo>
    )
  if (tela === "login") return <Fundo><Login api={api} aoEntrar={aplicar} /></Fundo>

  return (
    <Fundo>
      <Painel
        estado={estado!}
        api={api}
        offset={offset}
        mudo={mudo}
        alternarSom={alternarSom}
        aoAtualizar={(novo) => {
          depoisDaEtapa(estado, novo)
          aplicar(novo)
        }}
        aoSair={async () => {
          esquecerLogin()
          await api.acao({ acao: "salir" })
          setEstado(null)
          setTela("login")
        }}
      />
      {fila[0] && (
        <Celebrar
          c={fila[0]}
          fechar={() => {
            if (fila[0]?.tipo === "punto") voarMoeda(mudoRef.current, fila[0].n)
            setFila((f) => f.slice(1))
          }}
        />
      )}
    </Fundo>
  )
}

/* ═════════════════════════════════════════ LOGIN ═════════════════════════════════════════ */
function Login({ api, aoEntrar }: { api: Api; aoEntrar: (e: Estado) => void }) {
  const [pais, setPais] = useState(PAISES[0])
  const [abrir, setAbrir] = useState(false)
  const [numero, setNumero] = useState("")
  const [nome, setNome] = useState("")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)
  // Número que já jogou: nome vem preenchido e fica travado (o servidor também não deixa trocar)
  const [travado, setTravado] = useState(false)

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
        const r = (await api.acao({ acao: "consultar", telefono: tel })) as Estado & { existe?: boolean }
        if (!vivo) return
        if (r.ok && r.existe) {
          setNome(r.nome || "")
          setTravado(!!r.nome)
        } else if (travado) {
          setTravado(false)
          setNome("")
        }
      } catch {
        /* sem consulta: segue com o campo livre */
      }
    }, 400)
    return () => {
      vivo = false
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numero, pais])

  useEffect(() => {
    fetch("/api/get-country")
      .then((r) => r.json())
      .then((d) => {
        const p = PAISES.find((c) => c.code === d.country)
        if (p) setPais(p)
      })
      .catch(() => {})
  }, [])

  const entrar = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setErro("")
    if (nome.trim().length < 2) {
      setErro("Escribí tu nombre")
      return
    }
    const tel = telefoneComPais(numero, { nome: pais.name, ddi: pais.dial })
    if (!telefoneValido(tel)) {
      setErro("Revisá tu número de WhatsApp")
      return
    }
    setEnviando(true)
    try {
      const r = await api.acao({ acao: "entrar", telefono: tel, nombre: nome.trim() })
      if (r.ok) aoEntrar(r)
      else setErro(r.erro === "telefone_invalido" ? "Revisá tu número de WhatsApp" : "No pudimos entrar ahora. Probá de nuevo.")
    } catch {
      setErro("No pudimos entrar ahora. Probá de nuevo.")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center px-5 py-10">
      <h1 className="font-pixel max-w-lg text-center text-[19px] leading-9 text-white sm:text-[26px] sm:leading-[46px]">
        ACUMULA <span className="text-[#00D084]">CHANCES</span> PARA EL SORTEO DE LA CUENTA DE{" "}
        <span className="text-[#00D084]">25.000 USD</span>
      </h1>

      <Caixa className="mt-8">
        <form onSubmit={entrar}>
          <p className="block text-center text-[15px] text-zinc-200">
            Ingresá tu <b>WhatsApp</b> y <b>nombre</b> para acumular tus chances en el <b>sorteo</b>.
          </p>
          <label htmlFor="jr-tel" className="sr-only">WhatsApp</label>
          <div className="mt-5 flex gap-2">
            <div className="relative shrink-0">
              <button
                type="button"
                aria-label="Seleccionar país"
                aria-expanded={abrir}
                onClick={() => setAbrir(!abrir)}
                className="flex h-[52px] items-center gap-1.5 border-2 border-[#3a3a3a] bg-[#101010] px-3 text-white hover:border-[#00D084]"
              >
                <span className="text-xl">{pais.flag}</span>
                <span className="text-sm">{pais.dial}</span>
                <span className="text-xs text-zinc-400">▼</span>
              </button>
              {abrir && (
                <div className="absolute left-0 top-full z-50 mt-1 max-h-[40vh] min-w-[220px] overflow-y-auto border-2 border-[#3a3a3a] bg-[#151515] shadow-xl">
                  {PAISES.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => {
                        setPais(p)
                        setAbrir(false)
                      }}
                      className="flex w-full items-center gap-3 px-4 py-2 text-left text-white hover:bg-[#262626]"
                    >
                      <span className="text-xl">{p.flag}</span>
                      <span className="flex-1 text-sm">{p.name}</span>
                      <span className="text-sm text-zinc-400">{p.dial}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input
              id="jr-tel"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={numero}
              onChange={(e) => {
                setNumero(e.target.value.replace(/[^\d\s]/g, ""))
                if (erro) setErro("")
              }}
              placeholder={pais.placeholder}
              className={`h-[52px] min-w-0 flex-1 border-2 bg-[#101010] px-3 text-base text-white outline-none placeholder:text-zinc-600 ${erro ? "border-[#FFC83D]" : "border-[#3a3a3a] focus:border-[#00D084]"}`}
            />
          </div>
          <p className="mt-2 text-xs text-zinc-500">Ej. Argentina: 11 1111 1111 · Ej. Uruguay: 099 860 811</p>
          <label htmlFor="jr-nome" className="sr-only">Nombre</label>
          <input
            id="jr-nome"
            type="text"
            autoComplete="given-name"
            value={nome}
            maxLength={80}
            readOnly={travado}
            aria-readonly={travado}
            onChange={(e) => {
              if (travado) return
              setNome(e.target.value)
              if (erro) setErro("")
            }}
            placeholder="Tu nombre"
            className={`mt-3 h-[52px] w-full border-2 px-3 text-base outline-none placeholder:text-zinc-600 ${
              travado ? "cursor-not-allowed border-[#00D084]/60 bg-[#0f2a20] text-zinc-200" : "border-[#3a3a3a] bg-[#101010] text-white focus:border-[#00D084]"
            }`}
          />
          {travado && <p className="mt-2 text-xs text-[#00D084]">Ya jugaste con este número: entrás con tu cuenta.</p>}
          {erro && <p className="mt-2 text-sm text-[#FFC83D]">{erro}</p>}
          <BotaoArcade type="submit" disabled={enviando} className="mt-5">
            {enviando ? "CARGANDO…" : "▶ ENTRAR"}
          </BotaoArcade>
        </form>
      </Caixa>
    </div>
  )
}

/* ═════════════════════════════════════════ PAINEL ═════════════════════════════════════════ */
function Painel({
  estado,
  api,
  offset,
  mudo,
  alternarSom,
  aoAtualizar,
  aoSair,
}: {
  estado: Estado
  api: Api
  offset: number
  mudo: boolean
  alternarSom: () => void
  aoAtualizar: (e: Estado) => void
  aoSair: () => void
}) {
  const aulas = estado.aulas ?? []
  const pontos = estado.pontos ?? 0
  const total = estado.total ?? 12
  const abertaAtual = aulas.find((a) => a.estado === "aberta" && !faseFeita(a))?.aula ?? null
  const [aberta, setAberta] = useState<number | null>(abertaAtual)
  useEffect(() => setAberta((v) => v ?? abertaAtual), [abertaAtual])
  const irPara = (n: number) => {
    setAberta(n)
    setTimeout(() => document.getElementById(`clase-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
  }

  const social = estado.social ?? null
  // Os pontos da própria pessoa entram no letreiro na hora (o resumo do servidor tem 60 s de cache).
  const meuNome = primeiroNome(estado.nome)
  const meuPais = paisDoTelefone(estado.telefone)
  const [meus, setMeus] = useState<Evento[]>([])
  useEffect(() => {
    const a = estado.acao
    if (!a?.ponto || !meuNome) return
    setMeus((m) =>
      m.some((x) => x.aula === a.aula && x.etapa === a.etapa)
        ? m
        : [{ nome: meuNome, pais: meuPais, aula: a.aula, etapa: a.etapa, em: new Date(Date.now() + offset).toISOString() }, ...m],
    )
  }, [estado.acao, meuNome, meuPais, offset])
  const eventos = useMemo(() => {
    const doServidor = (social?.eventos ?? []).filter((e) => !meus.some((x) => x.nome === e.nome && x.aula === e.aula && x.etapa === e.etapa))
    return [...meus, ...doServidor].sort((a, b) => b.em.localeCompare(a.em))
  }, [social?.eventos, meus])
  const premio = estado.premio || PREMIO_PADRAO
  const aula4 = aulas.find((a) => a.aula === 4)
  const sorteo4 = aula4?.etapas.find((e) => e.etapa === 3)
  const tesouroAberto = sorteo4 ? sorteo4.status === "ganho" : !!aula4 && faseFeita(aula4) && pontosDa(aula4) > 0
  const jornadaFeita = aulas.length === 4 && aulas.every(faseFeita)

  return (
    <div className="mx-auto w-full max-w-xl pb-16">
      {/* HUD */}
      <header className="sticky top-0 z-30 border-b-4 border-black bg-[#151515]/95 px-5 pb-3 pt-[env(safe-area-inset-top,0px)] backdrop-blur">
        {/* ações das outras pessoas, fixas no topo */}
        <Letreiro eventos={eventos} meuNome={meuNome} offset={offset} />
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="font-pixel text-[11px] leading-4 tracking-wide text-[#00D084]">CHANCES ACUMULADAS</p>
            <p id="jr-hud-pontos" data-pontos={pontos} className="font-pixel mt-1.5 w-fit origin-left text-[32px] leading-none text-[#00D084] tabular-nums">
              {dois(pontos)}
            </p>
            <p className="font-pixel mt-3 text-[10px] leading-4 tracking-wide text-zinc-400">CHANCES POR GANAR</p>
            <p className="font-pixel mt-1 text-xl leading-none text-white tabular-nums">{total}</p>
          </div>
          <div className="flex min-w-0 flex-col items-end">
            <button
              onClick={alternarSom}
              aria-label={mudo ? "Activar sonido" : "Silenciar"}
              className="font-pixel border-2 border-[#3a3a3a] px-2.5 py-2 text-[9px] text-zinc-300 hover:border-[#00D084]"
            >
              {mudo ? "SONIDO OFF" : "SONIDO ON"}
            </button>
            {(estado.nome || estado.telefone) && (
              <p className="mt-2 max-w-[200px] truncate text-right text-[13px] font-semibold leading-5 text-white">
                {estado.nome}
                {estado.nome && estado.telefone ? " · " : ""}
                {estado.telefone ? `+${estado.telefone}` : ""}
              </p>
            )}
            <p className="mt-0.5 text-right text-xs leading-5 text-zinc-300">
              ¿Son tus datos?{" "}
              <button onClick={aoSair} className="font-semibold text-[#00D084] underline underline-offset-2 hover:text-white">
                ¿No es tu número? Cambiar
              </button>
            </p>
          </div>
        </div>
        <div className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${Math.max(1, total)}, minmax(0, 1fr))` }} aria-label={`${pontos} de ${total} chances`}>
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} data-seg={i} className={`h-3 border-2 border-black ${i < pontos ? "bg-[#00D084] shadow-[inset_0_-3px_0_#007A4D]" : "bg-[#2a2a2a]"}`} />
          ))}
        </div>
        <ProximaClase aulas={aulas} offset={offset} />
      </header>

      <div className="px-5 pt-6">
        {estado.nome && <p className="text-center text-xl font-bold text-white">¡Hola, {estado.nome.split(" ")[0]}! 👋</p>}
        <p className={`mx-auto max-w-md text-center text-2xl font-extrabold leading-tight text-white sm:text-3xl ${estado.nome ? "mt-2" : ""}`}>
          Acumulá chances para el sorteo de la <span className="text-[#00D084]">cuenta con 25.000 USD</span>
        </p>
        <Posicao estado={estado} irPara={irPara} />
        <AvisoPerda aulas={aulas} offset={offset} irPara={irPara} />

        <div className="relative mt-4">
          <div className="jr-pista absolute bottom-0 left-1/2 top-0 w-3 -translate-x-1/2" aria-hidden="true" />
          {aulas.map((a) => (
            <Fase
              key={a.aula}
              aula={a}
              api={api}
              offset={offset}
              expandida={aberta === a.aula}
              alternar={() => setAberta(aberta === a.aula ? null : a.aula)}
              aoAtualizar={aoAtualizar}
            />
          ))}

          {/* tesouro */}
          <div id="tesoro" className="relative z-10 mt-8 flex scroll-mt-28 flex-col items-center">
            <div className={`border-4 border-black p-4 ${tesouroAberto ? "bg-[#2b2210] jr-brilho" : "bg-[#1b1b1b]"}`}>
              <Pixel nome="trofeu" tom={tesouroAberto || jornadaFeita ? "cor" : "cinza"} tamanho={92} className={tesouroAberto ? "jr-flutuar" : ""} />
            </div>
            <p className={`font-pixel mt-3 text-xs ${tesouroAberto ? "text-[#FFC83D]" : "text-zinc-500"}`}>{tesouroAberto ? "¡PREMIO DESBLOQUEADO!" : "EL PREMIO"}</p>
            <p className="mt-1 text-center text-sm text-zinc-400">
              {jornadaFeita ? (pontos > total ? `Terminaste con ${pontos} chances acumuladas.` : `Terminaste con ${pontos} de ${total} chances acumuladas.`) : "Te espera al final de la clase 4."}
            </p>
            <div className="mt-3 max-w-xs border-2 border-black bg-[#1b1b1b] px-4 py-3 text-center">
              <p className="font-pixel text-[8px] text-[#FFC83D]">PREMIO</p>
              <p className="mt-1.5 text-sm text-zinc-200">{premio}</p>
              <p className="mt-1 text-xs text-zinc-500">Cada paso completado suma chances para el sorteo.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

/* ═════════════════════════════════════════ ENGAJAMENTO ═════════════════════════════════════════ */
function useAgora(offset: number, passo = 1000) {
  const [agora, setAgora] = useState(() => Date.now() + offset)
  useEffect(() => {
    setAgora(Date.now() + offset)
    const t = setInterval(() => setAgora(Date.now() + offset), passo)
    return () => clearInterval(t)
  }, [offset, passo])
  return agora
}

/* Faixa fixa no HUD: dia e hora da próxima aula. */
function ProximaClase({ aulas, offset }: { aulas: Aula[]; offset: number }) {
  const agora = useAgora(offset, 30_000)
  const fuso = useFuso()
  const ms = (s: string | null | undefined) => (s ? new Date(s).getTime() : NaN)
  const prox = aulas.find((a) => ms(a.libera_em) > agora)
  if (!prox) return null
  return (
    <p className="mt-2.5 text-center text-sm text-zinc-300">
      Próxima clase: <b className="text-[#00D084]">{quandoAula(ms(prox.libera_em), agora, fuso)}</b>
    </p>
  )
}

/* Fuso horário da pessoa pelo IP (cabeçalho da Vercel); sem ele, o do aparelho. */
let fusoCache: Promise<string> | null = null
function useFuso() {
  const local = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Montevideo"
    } catch {
      return "America/Montevideo"
    }
  })()
  const [fuso, setFuso] = useState(local)
  useEffect(() => {
    fusoCache ??= fetch("/api/get-country")
      .then((r) => r.json())
      .then((d) => (typeof d.timezone === "string" && d.timezone ? d.timezone : local))
      .catch(() => local)
    fusoCache.then((f) => {
      try {
        new Intl.DateTimeFormat("es", { timeZone: f })
        setFuso(f)
      } catch {
        /* fuso inválido: fica o do aparelho */
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return fuso
}

/** "hoy a las 20:00 h", "mañana a las 20:00 h" ou "el jueves 10/12 a las 20:00 h", no fuso informado. */
function quandoAula(quando: number, agora: number, fuso: string) {
  const dia = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit" }).format(t)
  const hora = new Intl.DateTimeFormat("es", { timeZone: fuso, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(quando)
  if (dia(quando) === dia(agora)) return `hoy a las ${hora} h`
  if (dia(quando) === dia(agora + 86_400_000)) return `mañana a las ${hora} h`
  const semana = new Intl.DateTimeFormat("es", { timeZone: fuso, weekday: "long" }).format(quando)
  const dm = new Intl.DateTimeFormat("es", { timeZone: fuso, day: "2-digit", month: "2-digit" }).format(quando)
  return `el ${semana} ${dm} a las ${hora} h`
}

/* % de jogadores com menos chances do que "alvo" (eu mesmo não conto). */
function percentil(dist: Record<string, number>, alvo: number, meu: number) {
  let total = 0
  let menos = 0
  for (const [k, n] of Object.entries(dist)) {
    total += n
    if (Number(k) < alvo) menos += n
  }
  if (meu < alvo) menos -= 1
  const outros = total - 1
  if (outros < 1) return null
  return Math.min(99, Math.max(0, Math.floor((menos / outros) * 100)))
}

/* Posição no sorteio: compara com os outros sem mostrar quantos participam. */
function Posicao({ estado, irPara }: { estado: Estado; irPara: (n: number) => void }) {
  const s = estado.social
  if (!s?.distribuicao || s.jogadores < MIN_SOCIAL) return null
  const p = estado.pontos ?? 0
  const atual = percentil(s.distribuicao, p, p)
  const aula = (estado.aulas ?? []).find((a) => a.estado === "aberta" && a.etapas.some((e) => e.status === "pendente"))
  const faltam = aula ? aula.etapas.filter((e) => e.status === "pendente").length : 0
  const futuro = aula ? percentil(s.distribuicao, p + faltam, p) : null
  const top = atual === null ? null : atual >= 90 ? 10 : atual >= 75 ? 25 : atual >= 50 ? 50 : null
  return (
    <div className="mx-auto mt-4 max-w-sm -translate-x-0.5 border-4 border-black bg-[#1f1a0b] px-4 py-3 text-center shadow-[4px_4px_0_#000]">
      {p > 0 && atual ? (
        <p className="text-[15px] leading-6 text-zinc-100">
          🏆 Tenés más chances que el <b className="text-lg text-[#FFC83D] tabular-nums">{atual}%</b> de los jugadores
          {top && <span className="font-pixel ml-2 inline-block bg-[#FFC83D] px-1.5 py-1 align-middle text-[8px] text-black">TOP {top}%</span>}
        </p>
      ) : (
        <p className="text-[15px] leading-6 text-zinc-100">🎯 {p > 0 ? "Seguí sumando chances para subir en el ranking" : "Sumá tu primera chance y empezá a subir en el ranking"}</p>
      )}
      {aula && futuro !== null && futuro > (atual ?? 0) && (
        <button onClick={() => irPara(aula.aula)} className="mt-1.5 text-sm font-semibold text-[#00D084] underline underline-offset-2">
          Completá la clase {aula.aula} y superás al {futuro}% ▸
        </button>
      )}
    </div>
  )
}

/* Aviso de perda: o prazo mais próximo de uma etapa ainda pendente. */
const NOME_ETAPA = ["la palabra clave", "el desafío", "el aviso"]
function AvisoPerda({ aulas, offset, irPara }: { aulas: Aula[]; offset: number; irPara: (n: number) => void }) {
  const agora = useAgora(offset)
  const prazos: { aula: number; etapa: number; ate: number; pontos: number }[] = []
  for (const a of aulas) {
    if (a.estado !== "aberta") continue
    for (const e of a.etapas) {
      if (e.status !== "pendente") continue
      if (e.etapa === 2 && !a.pergunta) continue
      if (e.etapa === 3 && !a.link_etapa3 && !a.etapa3_palavra) continue
      let ate = a.fecha_em ? new Date(a.fecha_em).getTime() : Infinity
      if (e.etapa === 2 && a.pergunta_fecha_em) ate = Math.min(ate, new Date(a.pergunta_fecha_em).getTime())
      if (e.etapa === 3 && a.aviso_fecha_em) ate = Math.min(ate, new Date(a.aviso_fecha_em).getTime())
      if (ate > agora && ate !== Infinity) prazos.push({ aula: a.aula, etapa: e.etapa, ate, pontos: e.pontos ?? 1 })
    }
  }
  if (!prazos.length) return null
  const min = Math.min(...prazos.map((x) => x.ate))
  const juntos = prazos.filter((x) => x.ate - min < 60_000 && x.aula === prazos.find((y) => y.ate === min)!.aula)
  const alvo = juntos[0]
  const oque = juntos.length > 1 ? `${juntos.length} pasos` : alvo.aula === 4 && alvo.etapa === 3 ? "el tesoro" : NOME_ETAPA[alvo.etapa - 1]
  return (
    <button
      onClick={() => irPara(alvo.aula)}
      className="mx-auto mt-3 block w-full max-w-sm -translate-x-0.5 border-2 border-[#FF5A5A] bg-[#2a1010] px-3 py-2.5 text-left shadow-[4px_4px_0_#000] sm:px-4"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-[13px] leading-5 text-zinc-100 sm:text-sm">
          ⚠️ Se cierra {oque} de la clase&nbsp;{alvo.aula}
          <span className="block text-xs text-[#FF8A8A]">
            Si no lo completás, perdés {juntos.reduce((s, x) => s + x.pontos, 0)} chance{juntos.reduce((s, x) => s + x.pontos, 0) > 1 ? "s" : ""}
          </span>
        </span>
        <span className="font-pixel shrink-0 text-xs text-[#FF5A5A] tabular-nums">{relogio(min - agora)}</span>
      </span>
    </button>
  )
}

/* Primeiro nome como o servidor mostra no letreiro (initcap da 1ª palavra). */
function primeiroNome(nome?: string | null) {
  const p = (nome ?? "").trim().split(/\s+/)[0] ?? ""
  return /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]{2,20}$/.test(p) ? p[0].toUpperCase() + p.slice(1).toLowerCase() : null
}
/* País pelo DDI, igual ao jornada_social. */
const DDI: [string, string][] = [["598", "UY"], ["595", "PY"], ["593", "EC"], ["54", "AR"], ["55", "BR"], ["56", "CL"], ["52", "MX"], ["57", "CO"], ["51", "PE"], ["58", "VE"], ["34", "ES"], ["1", "US"]]
function paisDoTelefone(tel?: string | null) {
  const d = (tel ?? "").replace(/\D/g, "")
  return DDI.find(([p]) => d.startsWith(p))?.[1] ?? null
}

/* Letreiro com pontos reais (primeiro nome + país), das últimas 24 h. O nome da própria pessoa aparece em verde. */
const ACAO_ETAPA = ["encontró la palabra clave", "acertó el desafío", "activó el aviso"]
function Letreiro({ eventos, meuNome, offset }: { eventos?: Evento[]; meuNome: string | null; offset: number }) {
  const agora = useAgora(offset, 30_000)
  const itens = (eventos ?? []).filter((e) => agora - new Date(e.em).getTime() < 24 * 3600_000).slice(0, 15)
  const temMeu = !!meuNome && itens.some((e) => e.nome === meuNome)
  // Com pouca gente ainda escondemos o letreiro, mas o ponto da própria pessoa sempre aparece.
  if (itens.length < 3 && !temMeu) return null
  const ha = (em: string) => {
    const m = Math.floor((agora - new Date(em).getTime()) / 60_000)
    return m < 1 ? "recién" : m < 60 ? `hace ${m} min` : `hace ${Math.floor(m / 60)} h`
  }
  const lista = (dup: boolean) =>
    itens.map((e, i) => (
      <span key={`${dup ? "d" : "o"}${i}`} aria-hidden={dup || undefined} className="mx-4 inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-zinc-300">
        <Pixel nome="moeda" tamanho={14} />
        {PAISES.find((p) => p.code === e.pais)?.flag ?? ""} <b className={meuNome && e.nome === meuNome ? "text-[#00D084]" : "text-white"}>{e.nome}</b>
        {e.aula === 4 && e.etapa === 3 ? " abrió el tesoro" : ` ${ACAO_ETAPA[e.etapa - 1]} de la clase ${e.aula}`}
        <span className="text-[#00D084]">+1</span>
        <span className="text-zinc-500">· {ha(e.em)}</span>
      </span>
    ))
  return (
    <div className="jr-letreiro -mx-5 overflow-hidden border-b-2 border-black bg-black/60 py-2" aria-label="Actividad reciente">
      <div className="jr-faixa" style={{ animationDuration: `${itens.length * 5}s` }}>
        {lista(false)}
        {lista(true)}
      </div>
    </div>
  )
}

/* "+1" verde voando do centro até o placar do HUD (depois do "+1 CHANCE"). */
function voarMoeda(mudo: boolean, n = 1) {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const alvo = document.getElementById("jr-hud-pontos")
    if (!alvo) return
    const r = alvo.getBoundingClientRect()
    const w = 44
    const x0 = window.innerWidth / 2 - w / 2
    const y0 = window.innerHeight / 2 - w / 2
    const x1 = r.left
    const y1 = r.top - 6
    for (let i = 0; i < 3; i++) {
      const el = document.createElement("div")
      el.textContent = `+${n}`
      el.style.cssText = `position:fixed;left:0;top:0;width:${w}px;z-index:60;pointer-events:none;font-family:var(--font-pixel),monospace;font-size:20px;line-height:1;color:#00D084;text-shadow:3px 3px 0 #000`
      document.body.appendChild(el)
      const desvio = (i - 1) * 50
      const anim = el.animate(
        [
          { transform: `translate(${x0}px,${y0}px) scale(2.4)` },
          { transform: `translate(${(x0 + x1) / 2 + desvio}px,${(y0 + y1) / 2}px) scale(1.7)`, offset: 0.5 },
          { transform: `translate(${x1}px,${y1}px) scale(1)` },
        ],
        { duration: 700, delay: i * 120, easing: "cubic-bezier(.45,0,.6,1)", fill: "both" },
      )
      anim.onfinish = () => {
        el.remove()
        if (i !== 2) return
        if (!mudo) SOM.toque()
        document.getElementById("jr-hud-pontos")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 380 })
        const n = Number(document.getElementById("jr-hud-pontos")?.dataset.pontos ?? 0)
        document.querySelector(`[data-seg="${n - 1}"]`)?.animate(
          [{ filter: "brightness(1)" }, { filter: "brightness(2.2)" }, { filter: "brightness(1)" }],
          { duration: 600 },
        )
      }
    }
  } catch {
    /* sem animação: segue normal */
  }
}

/* ═════════════════════════════════════════ FASE (uma aula) ═════════════════════════════════════════ */
function Fase({
  aula,
  api,
  offset,
  expandida,
  alternar,
  aoAtualizar,
}: {
  aula: Aula
  api: Api
  offset: number
  expandida: boolean
  alternar: () => void
  aoAtualizar: (e: Estado) => void
}) {
  const feita = faseFeita(aula)
  const pendentes = aula.etapas.filter((e) => e.status === "pendente")
  const faltaUma = aula.estado === "aberta" && pendentes.length === 1
  const etapaFaltando = faltaUma ? pendentes[0].etapa : null
  const bloqueada = aula.estado === "bloqueada"
  const pts = pontosDa(aula)
  const max = maximoDa(aula)
  const selo = bloqueada ? "BLOQUEADO" : feita ? "COMPLETADO" : aula.estado === "fechada" ? "FINALIZADO" : "POR COMPLETAR"
  const corSelo = bloqueada ? "bg-[#2a2a2a] text-zinc-400" : feita ? "bg-[#00D084] text-black" : aula.estado === "fechada" ? "bg-[#3a3a3a] text-zinc-300" : "bg-[#FFC83D] text-black jr-piscar-suave"

  return (
    <section id={`clase-${aula.aula}`} className="relative z-10 mt-7 scroll-mt-44">
      <div className={`mr-1 border-4 border-black ${bloqueada ? "bg-[#1a1a1a]" : "bg-[#202020]"} shadow-[4px_4px_0_#000]`}>
        <button onClick={alternar} disabled={bloqueada} className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={expandida}>
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center border-4 border-black ${bloqueada ? "bg-[#2a2a2a]" : feita ? "bg-[#00D084]" : "bg-[#FFC83D]"}`}>
            {bloqueada ? <Pixel nome="cadeado" tamanho={26} /> : <span className="font-pixel text-base text-black">{aula.aula}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-pixel text-[10px] leading-5 text-white">CHANCES DE LA CLASE {aula.aula}</p>
            {!bloqueada && (
              <p className="mt-1 text-xs text-zinc-400">
                Obtuviste el <b className={pts === max ? "text-[#00D084]" : "text-white"}>{Math.round((pts / Math.max(1, max)) * 100)}%</b> de los puntos
              </p>
            )}
            <span className={`font-pixel mt-2 inline-block px-2 py-1.5 text-[8px] ${corSelo}`}>{selo}</span>
          </div>
        </button>

        {/* troféus */}
        <div className="flex items-center justify-around border-t-4 border-black px-3 py-3">
          {aula.etapas.map((et) => {
            const i = et.etapa - 1
            const r = ROTULOS_ETAPA[i] ?? ROTULOS_ETAPA[0]
            const st = et.status
            const sprite: Sprite = aula.etapa3_palavra && i === 2 ? "chave" : aula.aula === 4 && i === 2 ? "bau" : r.sprite
            return (
              <div key={et.etapa} className="flex flex-col items-center gap-1.5">
                <div className={`border-2 p-1.5 ${etapaFaltando === et.etapa ? "jr-pulsar " : ""}${st === "ganho" ? "border-[#00D084] bg-[#0f2a20]" : st === "perdido" ? "border-[#FF5A5A] bg-[#2a1414]" : "border-[#333] bg-[#181818]"}`}>
                  <Pixel nome={sprite} tom={bloqueada ? "cinza" : tomDo(st)} tamanho={30} />
                </div>
                <span className={`font-pixel max-w-[64px] text-center text-[7px] leading-[10px] ${st === "ganho" ? "text-[#00D084]" : st === "perdido" ? "text-[#FF5A5A]" : "text-zinc-500"}`}>
                  {aula.etapa3_palavra && i === 2 ? "EXTRA" : aula.aula === 4 && i === 2 ? "SORTEO" : r.nome}
                  {(et.pontos ?? 1) > 1 && <><br />+{et.pontos} CHANCES</>}
                </span>
              </div>
            )
          })}
          <div className="text-center">
            <p className="font-pixel text-sm text-white tabular-nums">{pts}/{max}</p>
            <p className="font-pixel mt-1 text-[7px] text-zinc-500">CHANCES</p>
          </div>
        </div>

        {max - pts === 1 && (feita || aula.estado === "fechada") && (
          <p className="border-t-4 border-black bg-[#2a1d0a] px-4 py-2.5 text-center text-sm text-[#FFC83D]">
            ¡Casi! Te faltó <b>1 chance</b> para el máximo de esta clase{aula.aula < 4 ? ` — en la clase ${aula.aula + 1} vas por el máximo` : ""}.
          </p>
        )}

        {/* Clase 1 completa (3/3): aviso de que o Martín vai entrar em contato */}
        {aula.aula === 1 && pts === 3 && (
          <div className="border-t-4 border-black bg-[#0f2a20] px-4 py-4 text-center">
            <p className="font-pixel text-[10px] leading-5 text-[#00D084]">¡FELICITACIONES!</p>
            <p className="mt-2 text-[15px] leading-6 text-white">
              Ganaste <b>todos los puntos</b> de la Clase 1. Mañana te vamos a contactar desde este número de WhatsApp:
            </p>
            <img
              src="/images/jornada/contato-martin.webp"
              alt="Martin · @LaSemanadelInversionista"
              width={800}
              height={169}
              loading="lazy"
              className="mx-auto mt-3 w-full max-w-[19rem] rounded-xl bg-white p-1"
            />
            <p className="mt-2 text-xs text-zinc-400">Guardalo para no perderte el mensaje.</p>
          </div>
        )}

        {faltaUma && (
          <button onClick={() => !expandida && alternar()} className="jr-pulsar-fundo flex w-full items-center justify-center gap-2 border-t-4 border-black px-4 py-3 text-center">
            <span className="font-pixel jr-piscar text-[10px] text-[#FFC83D]">▼</span>
            <span className="text-sm font-semibold text-white">¡Te falta 1 paso para completar la clase {aula.aula}!</span>
          </button>
        )}

        {bloqueada && <Contagem aula={aula} offset={offset} />}

        {expandida && !bloqueada && (
          <div className="space-y-4 border-t-4 border-black bg-[#181818] px-3 py-4">
            {aula.etapas.some((e) => e.etapa === 1) && <div className={etapaFaltando === 1 ? "jr-destaque" : ""}><EtapaPalavra aula={aula} api={api} offset={offset} aoAtualizar={aoAtualizar} /></div>}
            {aula.etapas.some((e) => e.etapa === 2) && <div className={etapaFaltando === 2 ? "jr-destaque" : ""}><EtapaPergunta aula={aula} api={api} offset={offset} aoAtualizar={aoAtualizar} /></div>}
            {aula.etapas.some((e) => e.etapa === 3) && (
              <div className={etapaFaltando === 3 ? "jr-destaque" : ""}>
                {aula.etapa3_palavra
                  ? <EtapaPalavraExtra aula={aula} api={api} aoAtualizar={aoAtualizar} />
                  : <EtapaAviso aula={aula} api={api} offset={offset} aoAtualizar={aoAtualizar} />}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Contagem({ aula, offset }: { aula: Aula; offset: number }) {
  const alvo = aula.libera_em
  const [agora, setAgora] = useState(() => Date.now() + offset)
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now() + offset), 1000)
    return () => clearInterval(t)
  }, [offset])
  const ms = Math.max(0, new Date(alvo).getTime() - agora)
  useEffect(() => {
    if (ms === 0) {
      const t = setTimeout(() => window.location.reload(), 1500)
      return () => clearTimeout(t)
    }
  }, [ms])
  const s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const seg = s % 60
  const semRelogio = aula.aula === 4 // Clase 4: sem cronômetro nem lembrete de agenda (pedido de 10/12)
  return (
    <div className="border-t-4 border-black bg-[#141414] px-4 py-3 text-center">
      <p className={`text-sm text-zinc-200 ${semRelogio ? "" : "mb-2.5"}`}>🔒 <b className="text-[#FFC83D]">{maximoDa(aula)} chances</b> te esperan en la clase {aula.aula}</p>
      {!semRelogio && (
        <>
          <p className="font-pixel text-[8px] text-zinc-500">SE DESBLOQUEA EN</p>
          <p className="font-pixel mt-2 text-base text-[#FFC83D] tabular-nums">
            {d > 0 && <>{d}D </>}
            {dois(h)}:{dois(m)}:{dois(seg)}
          </p>
          <Calendario aula={aula} />
        </>
      )}
    </div>
  )
}

/* Lembrete na agenda: Google Agenda (link) e iPhone/Outlook (arquivo .ics). Duração estimada: 1h30. */
function Calendario({ aula }: { aula: Aula }) {
  const ini = new Date(aula.libera_em)
  const fim = new Date(ini.getTime() + 90 * 60_000)
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  const titulo = `La Semana del Inversionista · ${aula.titulo}`
  const detalhe = `Clase en vivo. Entrá a tu tablero para sumar chances: ${LINK_JORNADA}`
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titulo)}&dates=${z(ini)}/${z(fim)}&details=${encodeURIComponent(detalhe)}`
  const baixarIcs = () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//La Semana del Inversionista//Jornada//ES", "BEGIN:VEVENT",
      `UID:jornada-clase-${aula.aula}@metodoconsistente.com`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(ini)}`, `DTEND:${z(fim)}`,
      `SUMMARY:${titulo}`, `DESCRIPTION:${detalhe}`, `URL:${LINK_JORNADA}`,
      "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", `DESCRIPTION:${titulo}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n")
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `clase-${aula.aula}.ics`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <a href={google} target="_blank" rel="noopener noreferrer" className="font-pixel border-2 border-[#3a3a3a] bg-black px-2 py-2.5 text-[8px] leading-4 text-zinc-200 hover:border-[#00D084]">
        📅 GOOGLE CALENDAR
      </a>
      <button onClick={baixarIcs} className="font-pixel border-2 border-[#3a3a3a] bg-black px-2 py-2.5 text-[8px] leading-4 text-zinc-200 hover:border-[#00D084]">
        📅 IPHONE / OUTLOOK
      </button>
    </div>
  )
}

/* ───────────────────────── etapas ───────────────────────── */
function CaixaEtapa({ n, titulo, status, pontos = 1, children }: { n: number; titulo: string; status: StatusEtapa; pontos?: number; children: React.ReactNode }) {
  const borda = status === "ganho" ? "border-[#00D084]" : status === "perdido" ? "border-[#FF5A5A]/70" : "border-[#3a3a3a]"
  return (
    <div className={`border-2 ${borda} bg-[#101010] p-4`}>
      <div className="flex items-center gap-2">
        <span className="font-pixel flex h-6 w-6 items-center justify-center bg-[#3D8BFF] text-[9px] text-white">{n}</span>
        <p className="font-pixel text-[9px] leading-4 text-white">{titulo}</p>
        {status === "ganho" ? <span className="font-pixel ml-auto text-[8px] text-[#00D084]">+{pontos}</span>
          : pontos > 1 && <span className="font-pixel ml-auto text-[8px] text-[#FFC83D]">VALE {pontos}</span>}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  )
}

function useEnvio(api: Api, aula: Aula, etapa: number, aoAtualizar: (e: Estado) => void) {
  const [enviando, setEnviando] = useState(false)
  const enviar = async (valor: string) => {
    setEnviando(true)
    try {
      const r = await api.acao({ acao: "etapa", aula: aula.aula, etapa, valor })
      if (r.ok) aoAtualizar(r)
      else if ((r.erro === "pergunta_encerrada" || r.erro === "aviso_encerrado" || r.erro === "sem_tentativas") && r.aulas) aoAtualizar({ ...r, ok: true, erro: undefined })
      return r
    } catch {
      return { ok: false, erro: "indisponivel" } as Estado
    } finally {
      setEnviando(false)
    }
  }
  return { enviando, enviar }
}

/* Prazo de uma etapa (pergunta ao vivo / aviso da próxima live): conta até o limite e, quando zera, trava e recarrega o estado. */
function usePrazo(limiteIso: string | null | undefined, st: StatusEtapa, offset: number, api: Api, aoAtualizar: (e: Estado) => void) {
  const limite = limiteIso ? new Date(limiteIso).getTime() : null
  const [agora, setAgora] = useState(() => Date.now() + offset)
  useEffect(() => {
    if (!limite || st !== "pendente") return
    const t = setInterval(() => setAgora(Date.now() + offset), 1000)
    return () => clearInterval(t)
  }, [limite, st, offset])
  const restante = limite ? Math.max(0, limite - agora) : null
  const encerrou = restante === 0
  const avisouFim = useRef(false)
  useEffect(() => {
    if (encerrou && st === "pendente" && !avisouFim.current) {
      avisouFim.current = true
      api.estado().then((e) => e.ok && aoAtualizar(e)).catch(() => {})
    }
  }, [encerrou, st, api, aoAtualizar])
  return { restante, encerrou }
}

function TerminaEm({ restante }: { restante: number }) {
  return (
    <div className="mb-3 flex items-center justify-between border-2 border-[#FF5A5A] bg-[#2a1010] px-3 py-2">
      <span className="font-pixel text-[8px] text-[#FF8A8A]">TERMINA EN:</span>
      <span className="font-pixel text-sm text-[#FF5A5A] tabular-nums">{relogio(restante)}</span>
    </div>
  )
}

function EtapaPalavra({ aula, api, offset, aoAtualizar }: { aula: Aula; api: Api; offset: number; aoAtualizar: (e: Estado) => void }) {
  const st = (aula.etapas.find((e) => e.etapa === 1) ?? aula.etapas[0]).status
  const agora = useAgora(offset, 1000)
  const liberaPalavra = aula.palavra_libera_em ? new Date(aula.palavra_libera_em).getTime() : null
  const palavraBloqueada = liberaPalavra !== null && agora < liberaPalavra
  const [palavra, setPalavra] = useState("")
  const [aviso, setAviso] = useState("")
  const [tremer, setTremer] = useState(false)
  const { enviando, enviar } = useEnvio(api, aula, 1, aoAtualizar)
  const fechada = aula.estado === "fechada"
  const canjear = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!palavra.trim()) return
    setAviso("")
    const r = await enviar(palavra)
    if (!r.ok) {
      setTremer(true)
      setTimeout(() => setTremer(false), 500)
      setAviso(
        r.erro === "sem_tentativas"
          ? ""
          : r.erro === "palavra_bloqueada"
            ? "La palabra clave todavía no se liberó."
          : r.erro === "tente_de_novo"
            ? typeof r.restantes === "number"
              ? `Palabra incorrecta. Te ${r.restantes === 1 ? "queda 1 intento" : `quedan ${r.restantes} intentos`} 👀`
              : "Mmm… revisá la palabra y probá de nuevo 👀"
            : "No pudimos registrar ahora. Probá de nuevo.",
      )
    }
  }
  return (
    <CaixaEtapa n={1} titulo="PALABRA CLAVE" status={st} pontos={aula.etapas.find((e) => e.etapa === 1)?.pontos}>
      {st === "ganho" ? (
        <p className="text-sm text-[#FFC83D]">¡Llave conseguida! Palabra clave registrada.</p>
      ) : st === "perdido" ? (
        <p className="text-sm text-[#FF8A8A]">Usaste tus 3 intentos. Esta chance se perdió, pero todavía podés sumar en los otros pasos.</p>
      ) : fechada ? (
        <p className="text-sm text-zinc-400">Esta etapa ya cerró.</p>
      ) : palavraBloqueada ? (
        <p className="text-sm text-zinc-300">
          🔒 <b className="text-[#FFC83D]">Palabra clave bloqueada.</b>
        </p>
      ) : (
        <form onSubmit={canjear} className={tremer ? "jr-tremer" : ""}>
          <p className="text-sm text-zinc-300">Escribí la palabra clave que Martín dijo en la clase. Tenés hasta 3 intentos.</p>
          <div className="mt-3 flex gap-2">
            <input
              value={palavra}
              onChange={(e) => setPalavra(e.target.value)}
              placeholder="Palabra clave"
              aria-label="Palabra clave"
              className="h-12 min-w-0 flex-1 border-2 border-[#3a3a3a] bg-black px-3 text-base uppercase tracking-normal text-white outline-none placeholder:normal-case placeholder:tracking-normal focus:border-[#00D084] sm:tracking-wider"
            />
            <button disabled={enviando} className="font-pixel shrink-0 border-4 border-black bg-[#00D084] px-3 text-[9px] text-black shadow-[3px_3px_0_#000] active:translate-y-0.5 disabled:opacity-60">
              {enviando ? "…" : "CANJEAR"}
            </button>
          </div>
          {aviso && <p className="mt-2 text-sm text-[#FFC83D]">{aviso}</p>}
        </form>
      )}
    </CaixaEtapa>
  )
}

/* Palavra-chave extra (etapa 3): a que o Martín liberou ao vivo. Sem limite de tentativas. */
function EtapaPalavraExtra({ aula, api, aoAtualizar }: { aula: Aula; api: Api; aoAtualizar: (e: Estado) => void }) {
  const e3 = aula.etapas.find((e) => e.etapa === 3)
  const st = e3?.status ?? "pendente"
  const [palavra, setPalavra] = useState("")
  const [aviso, setAviso] = useState("")
  const [tremer, setTremer] = useState(false)
  const { enviando, enviar } = useEnvio(api, aula, 3, aoAtualizar)
  const fechada = aula.estado === "fechada"
  const canjear = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!palavra.trim()) return
    setAviso("")
    const r = await enviar(palavra)
    if (!r.ok) {
      setTremer(true)
      setTimeout(() => setTremer(false), 500)
      setAviso(r.erro === "tente_de_novo" ? "Mmm… esa no es. Revisá la palabra y probá de nuevo 👀" : "No pudimos registrar ahora. Probá de nuevo.")
    }
  }
  return (
    <CaixaEtapa n={3} titulo="PALABRA CLAVE EXTRA" status={st} pontos={e3?.pontos}>
      {st === "ganho" ? (
        <p className="text-sm text-[#FFC83D]">¡Palabra extra registrada! Sumaste una chance más.</p>
      ) : fechada || st === "perdido" ? (
        <p className="text-sm text-zinc-400">Esta etapa ya cerró.</p>
      ) : (
        <form onSubmit={canjear} className={tremer ? "jr-tremer" : ""}>
          <p className="text-sm text-zinc-300">Escribí la palabra clave extra que Martín liberó en el vivo del viernes y sumá una chance más.</p>
          <div className="mt-3 flex gap-2">
            <input
              value={palavra}
              onChange={(e) => setPalavra(e.target.value)}
              placeholder="Palabra clave extra"
              aria-label="Palabra clave extra"
              className="h-12 min-w-0 flex-1 border-2 border-[#3a3a3a] bg-black px-3 text-base uppercase tracking-normal text-white outline-none placeholder:normal-case placeholder:tracking-normal focus:border-[#00D084] sm:tracking-wider"
            />
            <button disabled={enviando} className="font-pixel shrink-0 border-4 border-black bg-[#00D084] px-3 text-[9px] text-black shadow-[3px_3px_0_#000] active:translate-y-0.5 disabled:opacity-60">
              {enviando ? "…" : "CANJEAR"}
            </button>
          </div>
          {aviso && <p className="mt-2 text-sm text-[#FFC83D]">{aviso}</p>}
        </form>
      )}
    </CaixaEtapa>
  )
}

function EtapaPergunta({ aula, api, offset, aoAtualizar }: { aula: Aula; api: Api; offset: number; aoAtualizar: (e: Estado) => void }) {
  const e2 = aula.etapas.find((e) => e.etapa === 2) ?? aula.etapas[1]
  const st = e2.status
  const respondida = e2.resposta
  const { enviando, enviar } = useEnvio(api, aula, 2, aoAtualizar)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [erroEnvio, setErroEnvio] = useState("")
  // Pergunta só ao vivo: cronômetro vermelho até pergunta_fecha_em; depois trava (replay não responde)
  const { restante, encerrou } = usePrazo(aula.pergunta_fecha_em, st, offset, api, aoAtualizar)
  const fechada = aula.estado === "fechada" || encerrou
  const letras = ["A", "B", "C", "D", "E"]
  return (
    <CaixaEtapa n={2} titulo="DESAFIO DE LA CLASE" status={st} pontos={aula.etapas.find((e) => e.etapa === 2)?.pontos}>
      {!aula.pergunta ? (
        <p className="text-sm text-zinc-400">El desafío aparece cuando empieza la clase.</p>
      ) : (
        <>
          {st === "pendente" && restante !== null && !encerrou && <TerminaEm restante={restante} />}
          <p className="text-[15px] font-semibold leading-snug text-white">{aula.pergunta}</p>
          <div className="mt-3 space-y-2">
            {aula.opcoes.map((op, i) => {
              const marcada = respondida != null ? Number(respondida) === i : escolha === i
              const travada = st !== "pendente" || fechada
              return (
                <button
                  key={i}
                  disabled={travada || enviando}
                  onClick={() => {
                    // Só seleciona; a resposta vai no botão ENVIAR (evita toque sem querer contar como erro)
                    setEscolha(i)
                    setErroEnvio("")
                    if (!mudoGlobal()) SOM.toque()
                  }}
                  className={`flex w-full items-start gap-3 border-2 p-3 text-left text-sm transition-colors ${
                    marcada ? "border-[#00D084] bg-[#0f2a20] text-white" : "border-[#333] bg-black text-zinc-200 hover:border-[#00D084]"
                  } ${travada && !marcada ? "opacity-50" : ""}`}
                >
                  <span className="font-pixel mt-0.5 text-[9px] text-[#00D084]">{letras[i]}</span>
                  <span>{op}</span>
                </button>
              )
            })}
          </div>
          {st === "pendente" && !fechada && (
            <>
              <button
                disabled={escolha === null || enviando}
                onClick={async () => {
                  if (escolha === null) return
                  const r = await enviar(String(escolha))
                  if (!r.ok && r.erro !== "pergunta_encerrada") setErroEnvio("No pudimos registrar ahora. Probá de nuevo.")
                }}
                className="font-pixel mt-3 flex h-12 w-full items-center justify-center border-4 border-black bg-[#00D084] text-[10px] text-black shadow-[3px_3px_0_#000] active:translate-y-0.5 disabled:bg-[#2a2a2a] disabled:text-zinc-500"
              >
                {enviando ? "…" : "ENVIAR RESPUESTA"}
              </button>
              <p className="mt-2 text-xs text-zinc-500">{escolha === null ? "Elegí una opción y tocá enviar. Tenés una sola oportunidad." : "Revisá tu opción: una vez enviada no se puede cambiar."}</p>
              {erroEnvio && <p className="mt-2 text-sm text-[#FFC83D]">{erroEnvio}</p>}
            </>
          )}
          {st !== "pendente" && respondida != null && <p className="mt-3 text-sm text-zinc-300">¡Respuesta registrada! Seguí con el próximo paso.</p>}
          {respondida == null && (encerrou || st === "perdido") && <p className="mt-3 text-sm text-zinc-400">El desafío estuvo disponible durante la clase en vivo.</p>}
        </>
      )}
    </CaixaEtapa>
  )
}

function EtapaAviso({ aula, api, offset, aoAtualizar }: { aula: Aula; api: Api; offset: number; aoAtualizar: (e: Estado) => void }) {
  const st = (aula.etapas.find((e) => e.etapa === 3) ?? aula.etapas[2]).status
  const { enviando, enviar } = useEnvio(api, aula, 3, aoAtualizar)
  const final = aula.aula === 4
  const rotulo = aula.rotulo_etapa3 ?? (final ? "ACTIVAR NOTIFICACION DE LA LIVE DEL SORTEO" : "ACTIVAR NOTIFICACION")
  // Aviso só antes da próxima live: até aviso_fecha_em (19:30 do dia). Depois não suma o ponto.
  const { restante, encerrou } = usePrazo(aula.aviso_fecha_em, st, offset, api, aoAtualizar)
  const fechada = aula.estado === "fechada" || encerrou
  const perdeuPrazo = st === "perdido" || (st === "pendente" && encerrou)
  return (
    <CaixaEtapa n={3} titulo={final ? "LIVE DEL SORTEO" : "AVISO DE LA PROXIMA CLASE"} status={st}>
      {st === "pendente" && restante !== null && !encerrou && aula.link_etapa3 && <TerminaEm restante={restante} />}
      {perdeuPrazo && !final ? (
        <p className="text-sm text-zinc-400">El aviso se podía activar hasta antes de que empiece la próxima clase.</p>
      ) : (
      <>
      <p className="text-sm text-zinc-300">
        {final
          ? 'El sorteo de la cuenta con 25.000 USD es en vivo. Se abre YouTube: tocá "Notificarme" 🔔 para que te avise cuando empiece.'
          : 'Se abre YouTube: tocá "Notificarme" 🔔 para que te avise cuando empiece la próxima clase.'}
      </p>
      {aula.link_etapa3 ? (
        <a
          href={aula.link_etapa3}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (st === "pendente" && !fechada && !enviando) void enviar("click")
          }}
          className="font-pixel mt-3 flex min-h-[52px] items-center justify-center border-4 border-black bg-[#FFC83D] px-3 text-center text-[9px] leading-4 text-black shadow-[4px_4px_0_#000] active:translate-y-0.5"
        >
          {"🔔 "}
          {rotulo}
        </a>
      ) : (
        <p className="font-pixel mt-3 border-2 border-dashed border-[#3a3a3a] p-3 text-center text-[8px] leading-4 text-zinc-500">DISPONIBLE PRONTO</p>
      )}
      </>
      )}
    </CaixaEtapa>
  )
}

function mudoGlobal() {
  try {
    return localStorage.getItem("jornada_mudo") === "1"
  } catch {
    return false
  }
}

/* ═════════════════════════════════════════ CELEBRAÇÕES ═════════════════════════════════════════ */
function Celebrar({ c, fechar }: { c: Celebracao; fechar: () => void }) {
  useEffect(() => {
    const t = setTimeout(fechar, c.tipo === "punto" ? 1200 : 4200)
    return () => clearTimeout(t)
  }, [c, fechar])
  const confete = useMemo(
    () =>
      Array.from({ length: c.tipo === "punto" ? 0 : 36 }).map((_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 1.6 + Math.random() * 1.4,
        cor: ["#FFC83D", "#00D084", "#FFFFFF", "#FF5A5A", "#5AB3FF"][i % 5],
      })),
    [c],
  )
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6" onClick={fechar} role="status" aria-live="polite">
      {confete.map((p, i) => (
        <span key={i} className="jr-confete" style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, background: p.cor }} />
      ))}
      {c.tipo === "punto" && (
        <div className="jr-pop flex flex-col items-center">
          <p className="font-pixel text-7xl text-[#00D084] [text-shadow:6px_6px_0_#000]">+{c.n}</p>
          <p className="font-pixel jr-subir mt-5 text-base text-white [text-shadow:3px_3px_0_#000]">{c.n > 1 ? "CHANCES" : "CHANCE"}</p>
        </div>
      )}
      {c.tipo === "fase" && (
        <div className="jr-pop w-full max-w-sm border-4 border-black bg-[#202020] text-center shadow-[8px_8px_0_#000]">
          <div className="jr-xadrez h-6 border-b-4 border-black" />
          <div className="p-6">
            <Pixel nome="trofeu" tamanho={84} className="jr-flutuar mx-auto" />
            <p className="font-pixel mt-5 text-[13px] leading-7 text-white">
              ¡COMPLETASTE TODOS
              <br />
              LOS PASOS DE LA
              <br />
              <span className="text-[#00D084]">CLASE {c.aula}!</span>
            </p>
            <p className="mt-3 text-zinc-300">Sumaste {c.pontos} de {c.max} chances en esta clase.</p>
            {c.pontos === c.max && <p className="mt-1 text-sm font-semibold text-[#00D084]">¡Máximo de la clase!</p>}
            {c.max - c.pontos === 1 && <p className="mt-1 text-sm font-semibold text-[#FFC83D]">¡Casi perfecto! Te faltó 1 para el máximo.</p>}
            <p className="font-pixel mt-4 text-[8px] text-zinc-500">PROXIMA: CLASE {c.aula + 1}</p>
          </div>
          <div className="jr-xadrez h-6 border-t-4 border-black" />
        </div>
      )}
      {c.tipo === "final" && (
        <div className="jr-pop w-full max-w-sm border-4 border-black bg-[#2b2210] p-6 text-center shadow-[8px_8px_0_#000]">
          <Pixel nome="bauAberto" tamanho={120} className="jr-flutuar mx-auto" />
          <p className="font-pixel mt-5 text-sm leading-7 text-[#FFC83D]">¡TESORO DESBLOQUEADO!</p>
          <p className="mt-3 text-zinc-200">¡Completaste todas las clases!</p>
          <p className="font-pixel mt-4 text-2xl text-white tabular-nums">
            {dois(c.pontos)}
            {c.pontos <= c.total && <span className="text-zinc-500">/{c.total}</span>}
          </p>
          <p className="font-pixel mt-1 text-[8px] text-zinc-400">CHANCES ACUMULADAS</p>
          {c.total - c.pontos === 1 && <p className="mt-3 text-sm font-semibold text-[#FFC83D]">¡Quedaste a 1 chance del máximo!</p>}
          <p className="mt-4 text-sm font-semibold text-[#00D084]">{c.pontos >= c.total ? "¡Máximo de chances para el sorteo de la cuenta con 25.000 USD!" : "Ya estás participando del sorteo de la cuenta con 25.000 USD."}</p>
        </div>
      )}
    </div>
  )
}

/* ═════════════════════════════════════════ BASE VISUAL ═════════════════════════════════════════ */
function Fundo({ children }: { children: React.ReactNode }) {
  return (
    <div className="jr-fundo min-h-[100svh] pb-20 text-white" style={{ fontFamily: "var(--font-exo), system-ui, sans-serif" }}>
      <style>{CSS}</style>
      {children}
      <BarraRespaldo />
    </div>
  )
}

/* Barra fixa no rodapé (igual à /clases): grupo de respaldo para quem teve o grupo de WhatsApp suspenso. */
function BarraRespaldo() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#FFC83D]/30 bg-[#121312]/95 backdrop-blur-md" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold leading-4 text-[#FFC83D]">⚠️ ¿Problemas con tu grupo?</p>
          <p className="mt-0.5 text-[12px] leading-4 text-white/65">Entrá al nuevo grupo oficial de WhatsApp.</p>
        </div>
        <a
          href={AJUDA.grupoRespaldo}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 rounded-full bg-[#FFC83D] px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-wide text-black shadow-[0_0_18px_rgba(255,200,61,0.3)] transition hover:brightness-110"
        >
          Entrar
        </a>
      </div>
    </div>
  )
}

function Caixa({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mr-1.5 w-full max-w-sm border-4 border-black bg-[#202020] p-4 shadow-[6px_6px_0_#000] sm:p-5 ${className}`}>{children}</div>
}

function BotaoArcade({ children, className = "", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={`font-pixel flex min-h-[56px] w-full items-center justify-center border-4 border-black bg-[#00D084] px-4 text-xs text-black shadow-[4px_4px_0_#000] transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_#000] disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  )
}

function Carregando() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-5">
      <Pixel nome="moeda" tamanho={48} className="jr-girar-rapido" />
      <p className="font-pixel jr-piscar text-[10px] text-zinc-400">CARGANDO…</p>
    </div>
  )
}

const CSS = `
.font-pixel{font-family:var(--font-pixel),ui-monospace,monospace;letter-spacing:.02em}
.jr-fundo{background-color:#121212;background-image:
  radial-gradient(#ffffff10 1px,transparent 1px),
  linear-gradient(180deg,#121212 0%,#161616 60%,#101010 100%);
  background-size:18px 18px,100% 100%}
.jr-pista{background:repeating-linear-gradient(180deg,#3a3a3a 0 14px,#2a2a2a 14px 28px);border-left:3px solid #000;border-right:3px solid #000}
.jr-xadrez{background:repeating-conic-gradient(#fff 0 25%,#111 0 50%) 0 0/16px 16px}
@keyframes jr-flutuar{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.jr-flutuar{animation:jr-flutuar 2.2s ease-in-out infinite}
@keyframes jr-girar{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.15)}}
.jr-girar{animation:jr-girar 2.4s steps(6) infinite}
.jr-girar-rapido{animation:jr-girar .6s steps(4) infinite}
@keyframes jr-piscar{0%,49%{opacity:1}50%,100%{opacity:0}}
.jr-piscar{animation:jr-piscar 1.1s steps(1) infinite}
@keyframes jr-piscar-suave{0%,100%{opacity:1}50%{opacity:.6}}
.jr-piscar-suave{animation:jr-piscar-suave 1.4s ease-in-out infinite}
@keyframes jr-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1)}}
.jr-pop{animation:jr-pop .45s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes jr-subir{0%{transform:translateY(16px);opacity:0}30%{opacity:1}100%{transform:translateY(-10px)}}
.jr-subir{animation:jr-subir 1.2s ease-out both}
@keyframes jr-tremer{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.jr-tremer{animation:jr-tremer .4s}
@keyframes jr-cair{0%{transform:translateY(-10vh) rotate(0)}100%{transform:translateY(110vh) rotate(540deg)}}
.jr-confete{position:fixed;top:0;width:8px;height:8px;animation:jr-cair linear both;pointer-events:none}
@keyframes jr-brilho{0%,100%{box-shadow:0 0 0 0 #FFC83D55}50%{box-shadow:0 0 28px 6px #FFC83D88}}
.jr-brilho{animation:jr-brilho 2s ease-in-out infinite}
@keyframes jr-pulsar{0%,100%{box-shadow:0 0 0 0 #FFC83D00}50%{box-shadow:0 0 0 4px #FFC83DAA}}
.jr-pulsar{animation:jr-pulsar 1.2s ease-in-out infinite}
@keyframes jr-pulsar-fundo{0%,100%{background:#2a1d0a}50%{background:#3d2a0c}}
.jr-pulsar-fundo{animation:jr-pulsar-fundo 1.6s ease-in-out infinite}
.jr-faixa{display:flex;width:max-content;animation:jr-rolar linear infinite}
.jr-letreiro:hover .jr-faixa{animation-play-state:paused}
@keyframes jr-rolar{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.jr-destaque{outline:3px solid #FFC83D;outline-offset:3px;animation:jr-pulsar 1.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.jr-pulsar,.jr-pulsar-fundo,.jr-destaque,.jr-faixa{animation:none}.jr-flutuar,.jr-girar,.jr-girar-rapido,.jr-piscar,.jr-piscar-suave,.jr-brilho,.jr-confete{animation:none}.jr-confete{display:none}}
`

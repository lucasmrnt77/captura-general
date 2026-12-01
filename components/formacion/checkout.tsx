"use client"

import { useEffect, useRef, useState } from "react"
import { telefoneComPais, telefoneValido } from "@/lib/telefone-pais"
import { DESTINO_PAGAMENTO } from "./conteudo"

/**
 * Botão "¡ACCEDER A LA FORMACIÓN!" com checkout antes do pagamento.
 * - Quem já jogou a jornada (cookie/aparelho) ou já passou por aqui: registra sozinho e segue direto.
 * - Quem não é conhecido: popup com nombre + WhatsApp (dados para os closers recuperarem quem não paga).
 * O registro nunca segura a venda: se falhar, a pessoa segue para o pagamento igual.
 * Sem <form> e sem input type="tel": o rastreio global da página dispara "lead_form_submit" nesses casos.
 */
const PAISES = [
  { code: "UY", name: "Uruguay", dial: "+598", flag: "🇺🇾", placeholder: "099 860 811" },
  { code: "AR", name: "Argentina", dial: "+54", flag: "🇦🇷", placeholder: "11 1111 1111" },
  { code: "CL", name: "Chile", dial: "+56", flag: "🇨🇱", placeholder: "9 8765 4321" },
  { code: "BR", name: "Brasil", dial: "+55", flag: "🇧🇷", placeholder: "11 98765 4321" },
  { code: "PY", name: "Paraguay", dial: "+595", flag: "🇵🇾", placeholder: "981 234567" },
  { code: "MX", name: "México", dial: "+52", flag: "🇲🇽", placeholder: "55 1234 5678" },
  { code: "CO", name: "Colombia", dial: "+57", flag: "🇨🇴", placeholder: "300 123 4567" },
  { code: "PE", name: "Perú", dial: "+51", flag: "🇵🇪", placeholder: "987 654 321" },
  { code: "EC", name: "Ecuador", dial: "+593", flag: "🇪🇨", placeholder: "99 123 4567" },
  { code: "VE", name: "Venezuela", dial: "+58", flag: "🇻🇪", placeholder: "412 123 4567" },
  { code: "US", name: "Estados Unidos", dial: "+1", flag: "🇺🇸", placeholder: "202 555 0123" },
  { code: "ES", name: "España", dial: "+34", flag: "🇪🇸", placeholder: "612 34 56 78" },
]

type Salvo = { tel: string; nome: string | null }
function lerSalvo(): Salvo | null {
  for (const chave of ["tde_cliente", "jornada_login"]) {
    try {
      const v = JSON.parse(localStorage.getItem(chave) ?? "null")
      if (v && /^\d{10,15}$/.test(String(v.tel))) return { tel: String(v.tel), nome: v.nome ? String(v.nome) : null }
    } catch {}
  }
  return null
}

function irParaPagamento() {
  // Mantém utm_* e afins da URL atual
  const busca = window.location.search
  window.location.href = DESTINO_PAGAMENTO + (busca && busca.length > 1 ? busca : "")
}

/** Registro silencioso (quem já é conhecido): não espera a resposta. */
function registrarSemEsperar(corpo: Record<string, unknown>) {
  const json = JSON.stringify(corpo)
  try {
    if (navigator.sendBeacon?.("/api/checkout", new Blob([json], { type: "application/json" }))) return
  } catch {}
  fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: json, keepalive: true }).catch(() => {})
}

export function BotaoAcessar({ className, children }: { className?: string; children: React.ReactNode }) {
  const [conhecidoServidor, setConhecidoServidor] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    fetch("/api/checkout", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setConhecidoServidor(!!d.conhecido))
      .catch(() => {})
  }, [])

  const clicar = () => {
    const salvo = lerSalvo()
    if (salvo || conhecidoServidor) {
      registrarSemEsperar({ telefono: salvo?.tel ?? "", nombre: salvo?.nome ?? "", origem: "automatico" })
      irParaPagamento()
      return
    }
    setAberto(true)
  }

  return (
    <>
      <button type="button" onClick={clicar} className={className}>
        {children}
      </button>
      {aberto && <Popup fechar={() => setAberto(false)} />}
    </>
  )
}

function Popup({ fechar }: { fechar: () => void }) {
  const [pais, setPais] = useState(PAISES[0])
  const [numero, setNumero] = useState("")
  const [nome, setNome] = useState("")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)
  const nomeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    nomeRef.current?.focus()
    fetch("/api/get-country")
      .then((r) => r.json())
      .then((d) => {
        const p = PAISES.find((c) => c.code === d.country)
        if (p) setPais(p)
      })
      .catch(() => {})
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar()
    window.addEventListener("keydown", esc)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", esc)
      document.body.style.overflow = ""
    }
  }, [fechar])

  const continuar = async () => {
    if (enviando) return
    setErro("")
    if (nome.trim().length < 2) return setErro("Escribí tu nombre")
    const tel = telefoneComPais(numero, { nome: pais.name, ddi: pais.dial })
    if (!telefoneValido(tel)) return setErro("Revisá tu número de WhatsApp")
    setEnviando(true)
    try {
      localStorage.setItem("tde_cliente", JSON.stringify({ tel, nome: nome.trim() }))
    } catch {}
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 4000)
    try {
      await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telefono: tel, nombre: nome.trim(), origem: "popup" }),
        signal: ctrl.signal,
      })
    } catch {
      /* segue para o pagamento mesmo assim */
    } finally {
      clearTimeout(t)
    }
    irParaPagamento()
  }

  const enter = (e: React.KeyboardEvent) => e.key === "Enter" && continuar()

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="ck-titulo" onClick={fechar}>
      <div className="w-full max-w-md rounded-t-2xl border border-white/10 bg-[#1b1b1b] p-6 text-left shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-orbitron text-[11px] tracking-[0.2em] text-[#00D084]">ÚLTIMO PASO</p>
            <h2 id="ck-titulo" className="font-orbitron mt-1 text-xl font-bold text-white">Antes del pago</h2>
          </div>
          <button type="button" onClick={fechar} aria-label="Cerrar" className="-mr-2 -mt-1 rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white">
            ✕
          </button>
        </div>
        <p className="mt-2 text-sm leading-6 text-zinc-300">Dejanos tu nombre y WhatsApp para acompañarte si tenés alguna duda con el pago.</p>

        <label className="mt-5 block text-sm font-semibold text-zinc-200" htmlFor="ck-nome">Nombre</label>
        <input
          id="ck-nome" ref={nomeRef} value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={enter}
          autoComplete="name" placeholder="Tu nombre" maxLength={80}
          className="mt-1.5 h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-base text-white outline-none placeholder:text-zinc-500 focus:border-[#00D084]"
        />

        <label className="mt-4 block text-sm font-semibold text-zinc-200" htmlFor="ck-tel">WhatsApp</label>
        <div className="mt-1.5 flex gap-2">
          <select
            aria-label="País" value={pais.code} onChange={(e) => setPais(PAISES.find((p) => p.code === e.target.value) ?? PAISES[0])}
            className="h-12 shrink-0 rounded-xl border border-white/10 bg-black/40 px-2 text-base text-white outline-none focus:border-[#00D084]"
          >
            {PAISES.map((p) => (
              <option key={p.code} value={p.code} className="bg-[#1b1b1b]">{p.flag} {p.dial}</option>
            ))}
          </select>
          <input
            id="ck-tel" value={numero} onChange={(e) => setNumero(e.target.value)} onKeyDown={enter}
            type="text" inputMode="tel" autoComplete="tel-national" placeholder={`Ej: ${pais.placeholder}`} maxLength={20}
            className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-4 text-base text-white outline-none placeholder:text-zinc-500 focus:border-[#00D084]"
          />
        </div>

        {erro && <p className="mt-3 text-sm text-[#FF6B6B]">{erro}</p>}

        <button
          type="button" onClick={continuar} disabled={enviando}
          className="font-orbitron mt-6 flex h-14 w-full items-center justify-center rounded-xl bg-[#00D084] text-sm font-bold tracking-wide text-black shadow-[0_0_30px_rgba(0,208,132,0.35)] transition hover:brightness-110 disabled:opacity-70"
        >
          {enviando ? "UN SEGUNDO…" : "CONTINUAR AL PAGO →"}
        </button>
        <p className="mt-3 text-center text-xs text-zinc-500">Tus datos solo se usan para ayudarte con tu inscripción.</p>
      </div>
    </div>
  )
}

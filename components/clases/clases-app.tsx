"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { AJUDA, CLASES, DURACAO_VIVO_MIN, type Clase } from "./conteudo"

/**
 * Parte viva de /clases: estado de cada aula pelo horário (próxima / en vivo / repetición),
 * cartão do sorteo com as chances de quem já jogou (cookie da /jornada) e barra fixa no celular
 * com a única ação que importa agora. Horários fixos: 20:00 em UY/AR/CL e 18:00 em Miami (data no calendário de Montevidéu).
 */

type Estado = "proxima" | "vivo" | "repeticion" | "sin_fecha"
type EtapaJ = { etapa: number; status: "ganho" | "perdido" | "pendente" }
type AulaJ = { aula: number; estado: "bloqueada" | "aberta" | "fechada"; etapas: EtapaJ[] }
type Jogo = { nome?: string | null; pontos: number; total: number; aulas: AulaJ[] }

const ROTULO_ETAPA = ["la palabra clave", "el desafío", "el aviso de la próxima clase"]

/* ── tempo ─────────────────────────────────────────────── */
function useAgora(inicial: number) {
  const [agora, setAgora] = useState(inicial)
  useEffect(() => {
    setAgora(Date.now())
    const t = setInterval(() => setAgora(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])
  return agora
}

/* Todas as aulas: 20:00 em Uruguai, Argentina e Chile; 18:00 em Miami. Data no calendário de Montevidéu. */
const UY = "America/Montevideo"
function diaUy(t: number, agora?: number) {
  const d = (x: number) => new Intl.DateTimeFormat("en-CA", { timeZone: UY, year: "numeric", month: "2-digit", day: "2-digit" }).format(x)
  if (agora !== undefined && d(t) === d(agora)) return "Hoy"
  if (agora !== undefined && d(t) === d(agora + 86_400_000)) return "Mañana"
  const semana = new Intl.DateTimeFormat("es", { timeZone: UY, weekday: "long" }).format(t)
  const dm = new Intl.DateTimeFormat("es", { timeZone: UY, day: "numeric", month: "numeric" }).format(t)
  return `${semana[0].toUpperCase()}${semana.slice(1)} ${dm}`
}
function Horarios({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/75 ${className}`}>
      <span><span aria-hidden>🇺🇾 🇦🇷 🇨🇱</span> <b className="text-white">20:00 h</b> <span className="sr-only">Uruguay, Argentina y Chile</span></span>
      <span className="text-white/25" aria-hidden>|</span>
      <span><span aria-hidden>🇺🇸</span> <b className="text-white">18:00 h</b> Miami</span>
    </p>
  )
}

function falta(t: number, agora: number) {
  const m = Math.max(0, Math.round((t - agora) / 60_000))
  if (m < 60) return `en ${m} min`
  if (m < 24 * 60) return `en ${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim()
  return null
}

function estadoDe(c: Clase, agora: number): Estado {
  if (!c.inicio) return "sin_fecha"
  const t = Date.parse(c.inicio)
  if (agora < t) return "proxima"
  if (agora < t + DURACAO_VIVO_MIN * 60_000) return "vivo"
  return "repeticion"
}

/* ── jogo (sorteo) ─────────────────────────────────────── */
function useJogo() {
  const [jogo, setJogo] = useState<Jogo | null | undefined>(undefined) // undefined = carregando, null = não jogou
  useEffect(() => {
    fetch("/api/jornada", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setJogo(d?.ok ? { nome: d.nome, pontos: d.pontos ?? 0, total: d.total ?? 12, aulas: d.aulas ?? [] } : null))
      .catch(() => setJogo(null))
  }, [])
  return jogo
}

/** Primeira etapa que ainda dá para fazer (aula aberta, etapa pendente). */
function proximaEtapa(j: Jogo) {
  for (const a of j.aulas) {
    if (a.estado !== "aberta") continue
    const e = a.etapas.find((x) => x.status === "pendente")
    if (e) return { aula: a.aula, etapa: e.etapa }
  }
  return null
}

/* ── UI ────────────────────────────────────────────────── */
const btnBase = "inline-flex items-center justify-center rounded-xl text-center font-extrabold uppercase tracking-wide transition"
const btn = `${btnBase} min-h-12 px-5 py-3 text-[14px]`
const btnVerde = `${btn} bg-[#00D084] text-black shadow-[0_0_24px_rgba(0,208,132,0.35)] hover:brightness-110`
const btnVermelho = `${btn} bg-[#ff3b3b] text-white shadow-[0_0_24px_rgba(255,59,59,0.4)] hover:brightness-110`
const btnContorno = `${btn} border border-white/20 text-white hover:border-[#00D084]/70`
const btnOff = `${btn} cursor-default border border-white/10 text-white/40`

/** Onda pulsando atrás do botão (só na aula do momento). */
/* Halo que respira em volta do botão (sem aumentar o botão nem vazar do cartão). */
const KEYFRAMES = `@keyframes clpulso{0%{box-shadow:0 0 0 0 rgba(var(--pulso),.55)}70%{box-shadow:0 0 0 10px rgba(var(--pulso),0)}100%{box-shadow:0 0 0 0 rgba(var(--pulso),0)}}`
const pulsa = "animate-[clpulso_1.8s_ease-out_infinite] motion-reduce:animate-none"

function Acao({ c, estado, cheio = false, atual = false, bloqueio, compacto = false }: { c: Clase; estado: Estado; cheio?: boolean; atual?: boolean; bloqueio?: string; compacto?: boolean }) {
  if (compacto) return <AcaoArte c={c} estado={estado} atual={atual} bloqueio={bloqueio} />
  const w = cheio ? "w-full" : "w-full sm:w-auto"
  if (bloqueio) return <span className={`${btn} ${w} cursor-default border border-white/10 bg-[#2a2c2a]/90 text-white/55`}>🔒 {bloqueio}</span>
  if (!c.youtube) return <span className={`${btnOff} ${w}`}>Link disponible pronto</span>
  const props = { href: c.youtube, target: "_blank", rel: "noreferrer" }
  if (estado === "vivo")
    return (
      <a {...props} className={`${btnVermelho} ${w} ${pulsa}`} style={{ ["--pulso" as string]: "255,59,59" }}>
        <span className="mr-2 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-white" aria-hidden /> Entrar al vivo
      </a>
    )
  if (estado === "repeticion") return <a {...props} className={`${btnVerde} ${w}`}>▶ Ver repetición</a>
  if (atual)
    return (
      <a {...props} className={`${btnVerde} ${w} ${pulsa}`} style={{ ["--pulso" as string]: "0,208,132" }}>
        🔔 Activar recordatorio
      </a>
    )
  return <a {...props} className={`${btnContorno} ${w}`}>🔔 Activar recordatorio</a>
}

/** Botão sobre a arte: pílula larga com halo verde-escuro (como a página original), na faixa preta da base. */
function AcaoArte({ c, estado, atual, bloqueio }: { c: Clase; estado: Estado; atual: boolean; bloqueio?: string }) {
  const pilula =
    "flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-center text-[13px] font-extrabold uppercase tracking-wide transition lg:min-h-10 lg:text-[12px] lg:tracking-normal"
  const halo = (cor: string, pulsar: boolean, rgb?: string) => ({
    className: `block w-full rounded-full p-1.5 ${cor} ${pulsar ? pulsa : ""}`,
    style: rgb ? { ["--pulso" as string]: rgb } : undefined,
  })
  if (bloqueio)
    return (
      <span {...halo("bg-white/[0.06]", false)}>
        <span className={`${pilula} cursor-default bg-[#2b2d2b] text-white/55`}>🔒 {bloqueio}</span>
      </span>
    )
  if (!c.youtube)
    return (
      <span {...halo("bg-white/[0.06]", false)}>
        <span className={`${pilula} cursor-default bg-[#2b2d2b] text-white/55`}>Link disponible pronto</span>
      </span>
    )
  const props = { href: c.youtube, target: "_blank", rel: "noreferrer" }
  if (estado === "vivo")
    return (
      <span {...halo("bg-[#ff3b3b]/20", true, "255,59,59")}>
        <a {...props} className={`${pilula} bg-[#ff3b3b] text-white hover:brightness-110`}>
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden /> Entrar al vivo
        </a>
      </span>
    )
  const verde = `${pilula} bg-[#00D084] text-black hover:brightness-110`
  if (estado === "repeticion")
    return (
      <span {...halo("bg-[#00D084]/15", false)}>
        <a {...props} className={verde}>▶ Ver repetición</a>
      </span>
    )
  return (
    <span {...halo("bg-[#00D084]/15", atual, "0,208,132")}>
      <a {...props} className={atual ? verde : `${pilula} border border-white/25 bg-black/60 text-white`}>🔔 Activar recordatorio</a>
    </span>
  )
}

/** Embaixo da arte, depois que a aula termina: baixar o material da aula. */
function Material({ c }: { c: Clase }) {
  const pilula = "flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-center text-[13px] font-extrabold uppercase tracking-wide transition lg:min-h-10 lg:text-[12px] lg:tracking-normal"
  if (!c.material)
    return (
      <span className="block w-full rounded-full bg-white/[0.06] p-1.5">
        <span className={`${pilula} cursor-default bg-[#2b2d2b] text-white/55`}>🔒 Material próximamente</span>
      </span>
    )
  if (c.presentacion)
    return (
      <span className="flex w-full gap-1.5 rounded-full bg-white/[0.06] p-1.5">
        <a href={c.material} target="_blank" rel="noreferrer" className={`${pilula} flex-1 !gap-1.5 !px-2 !tracking-normal border border-[#00D084]/60 bg-black text-[#00D084] hover:bg-[#00D084]/10`}>
          📥 Material
        </a>
        <a href={c.presentacion} target="_blank" rel="noreferrer" className={`${pilula} flex-1 !gap-1.5 !px-2 !tracking-normal border border-white/30 bg-black text-white hover:bg-white/10`}>
          📊 Presentación
        </a>
      </span>
    )
  return (
    <span className="block w-full rounded-full bg-white/[0.06] p-1.5">
      <a href={c.material} target="_blank" rel="noreferrer" className={`${pilula} border border-[#00D084]/60 bg-black text-[#00D084] hover:bg-[#00D084]/10`}>
        📥 Descargar material
      </a>
    </span>
  )
}

function Selo({ estado }: { estado: Estado }) {
  const base = "rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
  if (estado === "vivo") return <span className={`${base} bg-[#ff3b3b] text-white`}>● En vivo</span>
  if (estado === "repeticion") return <span className={`${base} bg-[#00D084]/15 text-[#00D084]`}>Repetición disponible</span>
  if (estado === "proxima") return <span className={`${base} bg-white/10 text-white/80`}>Próximamente</span>
  return <span className={`${base} bg-white/10 text-white/60`}>Fecha por confirmar</span>
}

export function ClasesApp({ agoraServidor }: { agoraServidor: number }) {
  const agora = useAgora(agoraServidor)
  const jogo = useJogo()

  const lista = useMemo(() => CLASES.map((c) => ({ c, estado: estadoDe(c, agora) })), [agora])
  const aoVivo = lista.find((x) => x.estado === "vivo")
  const proxima = lista.find((x) => x.estado === "proxima")
  const ultimaRep = [...lista].reverse().find((x) => x.estado === "repeticion")
  const destaque = aoVivo ?? proxima ?? ultimaRep ?? lista[0]
  const pend = jogo ? proximaEtapa(jogo) : null

  return (
    <>
      {/* Sorteo: chamada simples para a palavra-chave */}
      <section id="sorteo" className="mx-auto mt-7 max-w-3xl scroll-mt-6 px-6 text-center sm:px-8">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-white/70">Participá del sorteo de una cuenta de 25.000 USD</p>
        <a href="/jornada" className={`${btnVerde} ${pulsa} mt-3 w-full max-w-[19rem] sm:max-w-sm`} style={{ ["--pulso" as string]: "0,208,132" }}>
          {pend && pend.etapa !== 1 ? "Seguir sumando chances" : "Ingresá la palabra clave"}
        </a>
        {jogo && (
          <p className="mt-3 text-[13px] text-white/60">
            Tenés <b className="text-[#00D084]">{jogo.pontos}</b> {jogo.pontos > jogo.total ? "chances" : `de ${jogo.total} chances`}
          </p>
        )}
        {/* Grupo de respaldo: para quem teve o grupo de WhatsApp suspenso */}
        <p className="mx-auto mt-7 max-w-[19rem] text-[14px] font-bold leading-5 text-[#FFC83D] sm:max-w-sm">⚠️ ¿Tuviste algún problema con tu grupo?</p>
        <p className="mx-auto mt-1 max-w-[19rem] text-[13px] leading-5 text-white/70 sm:max-w-sm">Tocá el botón para acceder a uno de los grupos oficiales.</p>
        <a
          href={AJUDA.grupoRespaldo}
          target="_blank"
          rel="noreferrer"
          className={`${btn} mt-3 w-full max-w-[19rem] bg-[#FFC83D] text-black shadow-[0_0_20px_rgba(255,200,61,0.25)] hover:brightness-110 sm:max-w-sm`}
        >
          Entrar al grupo de respaldo
        </a>
      </section>

      {/* Barra fixa no rodapé: grupo de respaldo sempre à mão (quem teve o grupo de WhatsApp suspenso) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#FFC83D]/30 bg-[#121312]/95 backdrop-blur-md" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5 sm:px-8">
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

      {/* Próxima clase / ao vivo: uma faixa compacta */}
      <section className="mx-auto mt-6 max-w-3xl px-6 sm:px-8">
        <div
          className={`flex flex-col items-center gap-3 rounded-2xl border px-4 py-3.5 text-center sm:flex-row sm:justify-between sm:text-left ${destaque.estado === "vivo" ? "border-[#ff3b3b]/60 bg-[#ff3b3b]/[0.07]" : "border-[#00D084]/40 bg-[#00D084]/[0.05]"}`}
        >
          <div>
            <p className="text-[15px] font-extrabold text-white">
              {destaque.estado === "vivo" ? `🔴 ¡Estamos en vivo! ${destaque.c.titulo}` : destaque.estado === "repeticion" ? `Última clase: ${destaque.c.titulo}` : `Próxima clase: ${destaque.c.titulo}`}
              {destaque.estado === "proxima" && destaque.c.inicio && <span className="font-normal text-white/70"> · {diaUy(Date.parse(destaque.c.inicio), agora)}</span>}
            </p>
            {destaque.c.inicio && destaque.estado === "proxima" && <Horarios className="mt-1 justify-center sm:justify-start" />}
          </div>
          <div className="shrink-0">
            <Acao c={destaque.c} estado={destaque.estado} />
          </div>
        </div>
      </section>

      {/* Clases y repeticiones */}
      <style>{KEYFRAMES}</style>
      {/* Faixa "REPETICIONES" bem visível (como na página original) */}
      <div id="repeticiones" className="mt-10 scroll-mt-0 bg-white py-4 text-center">
        <h2 className="text-[26px] font-extrabold uppercase tracking-wide text-[#00ad5c] sm:text-4xl">Repeticiones</h2>
      </div>
      <section className="mx-auto mt-8 max-w-[1240px] px-6 sm:px-8">
        <div className="mx-auto grid max-w-sm gap-6 sm:max-w-none sm:grid-cols-2 lg:grid-cols-4">
          {lista.map(({ c, estado }) => {
            const feito = jogo?.aulas.find((a) => a.aula === c.n)?.etapas.filter((e) => e.status === "ganho").length
            // Aula do momento: a que está ao vivo ou, se nenhuma, a próxima. As futuras depois dela ficam bloqueadas (cinza).
            const atual = c.n === (aoVivo ?? proxima)?.c.n
            const bloqueada = (estado === "proxima" || estado === "sin_fecha") && !atual
            const bloqueio = bloqueada ? (c.inicio ? `Se libera el ${diaUy(Date.parse(c.inicio)).split(" ")[1]}` : "Próximamente") : undefined
            return (
              <article
                key={c.n}
                className="flex flex-col gap-3"
              >
                {c.img && (
                  <div className={`relative aspect-[9/16] w-full overflow-hidden rounded-2xl border ${estado === "vivo" ? "border-[#ff3b3b]/70" : bloqueada ? "border-white/10" : atual ? "border-[#00D084]/70" : "border-[#00D084]/35"}`}>
                    <Image src={c.img} alt={`${c.titulo}: ${c.tema}`} fill sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 340px" className={`object-cover ${bloqueada ? "opacity-60 grayscale" : ""}`} />
                    {/* botão na faixa preta da base da arte */}
                    {/* com material (aula terminada): repetição em cima e material embaixo, os dois dentro da arte */}
                    <div className={`absolute inset-x-0 flex flex-col items-center gap-1 px-[7%] ${estado === "repeticion" ? "bottom-[3%]" : "bottom-[5%]"}`}>
                      <Acao c={c} estado={estado} cheio atual={atual} bloqueio={bloqueio} compacto />
                      {estado === "repeticion" && <Material c={c} />}
                    </div>
                  </div>
                )}
                {!c.img && (
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-extrabold text-white">{c.titulo}</h3>
                    <Selo estado={estado} />
                  </div>
                )}
                {typeof feito === "number" && estado !== "proxima" && (
                  <p className="px-1 text-center text-[13px] text-white/70">
                    Tus chances en esta clase: <b className="text-[#00D084]">{feito}/3</b>
                  </p>
                )}
                {!c.img && (
                  <div className="mt-auto">
                    <Acao c={c} estado={estado} cheio atual={atual} bloqueio={bloqueio} />
                    {estado === "repeticion" && <div className="mt-3"><Material c={c} /></div>}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

    </>
  )
}

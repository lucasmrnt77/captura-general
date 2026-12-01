import type { Metadata } from "next"
import Image from "next/image"
import { Orbitron, Exo_2 } from "next/font/google"
import { BotaoAcessar } from "@/components/formacion/checkout"
import { VideoLeve } from "@/components/formacion/video"
import { IMG, INCLUYE, NOTA_EL_PAIS, RECIBES, REGALOS, SOBRE_MARTIN, TERMOS, VIDEO_DEPOIMENTOS, type Item } from "@/components/formacion/conteudo"

/**
 * /formacion — página de vendas do Expert Trader (cópia de traderdelite.net com a identidade Martin Trader).
 * No mesmo domínio da jornada: quem jogou é reconhecido no "¡ACCEDER A LA FORMACIÓN!" e segue direto;
 * os demais preenchem nombre + WhatsApp antes de ir para a seleção de país (traderdelite.net/seleccionar-pais/).
 * Página estática (sem dado por pessoa no servidor): carrega do cache da Vercel.
 */
const orbitron = Orbitron({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-orbitron", display: "swap" })
const exo = Exo_2({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-exo", display: "swap" })

export const metadata: Metadata = {
  title: "Expert Trader | Martin Morales",
  description: "Aprende el método con el que personas comunes generan entre 500 y 2.000 USD mensuales con el trading.",
  robots: "noindex, nofollow",
}

const VERDE = "#00D084"
const cta =
  "font-orbitron inline-flex h-14 w-full max-w-md items-center justify-center rounded-xl bg-[#00D084] px-6 text-sm font-bold tracking-wide text-black shadow-[0_0_30px_rgba(0,208,132,0.35)] transition hover:brightness-110 sm:text-base"

function Inscribirme() {
  return (
    <div className="mt-10 flex justify-center px-4">
      <a href="#precios" className={cta}>¡QUIERO INSCRIBIRME!</a>
    </div>
  )
}

function Titulo({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-orbitron scroll-mt-6 text-center text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
      {children}
      <span className="mx-auto mt-4 block h-1 w-16 rounded-full" style={{ background: VERDE }} />
    </h2>
  )
}

function Cartoes({ itens }: { itens: Item[] }) {
  return (
    <div className="mx-auto mt-10 grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">
      {itens.map((it) => (
        <article key={it.titulo} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1c1c1c]">
          <div className="relative aspect-square w-full bg-black/30">
            <Image src={it.img} alt={it.titulo} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-contain" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <h3 className="font-orbitron text-base font-bold uppercase leading-snug text-white">{it.titulo}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-6 text-zinc-300">{it.texto}</p>
            {it.valor && <p className="mt-4 w-fit rounded-full bg-[#00D084]/10 px-3 py-1 text-sm font-semibold text-[#00D084]">{it.valor}</p>}
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Formacion() {
  return (
    <main className={`${orbitron.variable} ${exo.variable} font-exo min-h-screen bg-[#141414] text-white`}>
      <style>{`.font-orbitron{font-family:var(--font-orbitron),sans-serif}.font-exo{font-family:var(--font-exo),sans-serif}`}</style>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-16 pt-10 sm:pt-14">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(0,208,132,0.18),transparent_65%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <Image src={IMG.hero} alt="Expert Trader: todo lo que incluye" width={743} height={455} priority sizes="(min-width: 768px) 743px, 100vw" className="mx-auto h-auto w-full max-w-[743px]" />
          <h1 className="mx-auto mt-6 max-w-3xl text-[26px] font-medium leading-tight sm:text-4xl">
            Aprende <b className="font-extrabold">el método</b> con el que <b className="font-extrabold">personas comunes</b> generan entre{" "}
            <b className="font-extrabold">500 y 2.000 USD</b> mensuales <b className="font-extrabold" style={{ color: VERDE }}>con el trading</b>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-7 text-zinc-300">
            Un paso a paso real y probado, incluso por personas <b className="text-white">sin conocimientos previos</b>, <b className="text-white">con poco tiempo y capital</b>.
          </p>
        </div>
        <Inscribirme />
      </section>

      {/* Qué incluye */}
      <section className="bg-[#181818] py-16">
        <Titulo>¿Qué incluye?</Titulo>
        <Cartoes itens={INCLUYE} />
        <Inscribirme />
      </section>

      {/* Regalos */}
      <section className="py-16">
        <Titulo>Comprando hoy de regalo</Titulo>
        <Cartoes itens={REGALOS} />
        <Inscribirme />
      </section>

      {/* Inversión */}
      <section className="bg-[#181818] px-4 py-16">
        <Titulo id="precios">Inversión de la formación</Titulo>
        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-[#00D084]/40 bg-[#1c1c1c] p-6 shadow-[0_0_60px_rgba(0,208,132,0.12)] sm:p-10">
          <Image src={IMG.hero} alt="" width={584} height={358} sizes="(min-width: 640px) 584px, 100vw" className="mx-auto h-auto w-full max-w-[584px]" />
          <h3 className="font-orbitron mt-6 text-center text-lg font-bold uppercase sm:text-xl">Si ingresas recibes hoy</h3>
          <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {RECIBES.map((r) => (
              <li key={r} className="flex gap-2.5 text-[15px] leading-6 text-zinc-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00D084] text-xs font-bold text-black">✓</span>
                {r}
              </li>
            ))}
          </ul>
          <div className="mt-8 border-t border-white/10 pt-8 text-center">
            <p className="text-lg text-zinc-300">
              Total: <s className="decoration-[#FF5A5A] decoration-2">$6.430 USD</s>
            </p>
            <p className="text-lg text-zinc-300">Precio final: $1.497 USD</p>
            <p className="font-orbitron mt-5 text-sm tracking-[0.2em] text-zinc-400">PRIMEROS 120</p>
            <p className="font-orbitron mt-1 text-5xl font-extrabold sm:text-6xl" style={{ color: VERDE }}>$997 <span className="text-2xl sm:text-3xl">USD</span></p>
            <div className="mt-8 flex justify-center">
              <BotaoAcessar className={cta}>¡ACCEDER A LA FORMACIÓN!</BotaoAcessar>
            </div>
            <p className="mt-4 text-sm text-zinc-400">
              Al comprar, aceptás nuestros{" "}
              <a href={TERMOS} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">Términos y Condiciones y la Política de Reembolso</a>.
            </p>
            <Image src={IMG.pagamentos} alt="Medios de pago: Mercado Pago, Visa, Mastercard, American Express, efectivo y transferencia" width={584} height={265} sizes="(min-width: 640px) 584px, 100vw" className="mx-auto mt-6 h-auto w-full max-w-[420px]" />
          </div>
        </div>
      </section>

      {/* Testimonios */}
      <section className="px-4 py-16">
        <Titulo>Personas reales que ya lo lograron</Titulo>
        <div className="mx-auto mt-10 max-w-3xl">
          <VideoLeve id={VIDEO_DEPOIMENTOS} titulo="Personas reales que ya lo lograron" />
        </div>
        <Inscribirme />
      </section>

      {/* Quién es Martín */}
      <section className="bg-[#181818] px-4 py-16">
        <Titulo>¿Quién es Martín Morales y por qué te puede ayudar?</Titulo>
        <div className="mx-auto mt-10 grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <Image src={IMG.martin} alt="Martín Morales" width={800} height={753} sizes="(min-width: 768px) 480px, 100vw" className="h-auto w-full rounded-2xl" />
          <div className="space-y-4 text-[16px] leading-7 text-zinc-300">
            {SOBRE_MARTIN.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Nota El País */}
      <section className="px-4 py-16">
        <Titulo>Nota en diario uruguayo — El País</Titulo>
        <a href={NOTA_EL_PAIS} target="_blank" rel="noreferrer" className="group mx-auto mt-10 block max-w-md">
          <Image src={IMG.nota} alt="Nota sobre Martín Morales en el diario El País (Uruguay)" width={800} height={956} sizes="(min-width: 640px) 448px, 100vw" className="h-auto w-full rounded-2xl border border-white/10 transition group-hover:border-[#00D084]/60" />
          <p className="font-orbitron mt-4 text-center text-sm tracking-wide text-[#00D084]">TOCA PARA ACCEDER A LA NOTA</p>
        </a>
        <Inscribirme />
      </section>

      <footer className="border-t border-white/5 px-4 py-8 text-center text-xs text-zinc-500">
        © Trader de Elite · <a href={TERMOS} target="_blank" rel="noreferrer" className="underline underline-offset-2">Términos y Condiciones</a>
      </footer>
    </main>
  )
}

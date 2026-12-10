import type { Metadata } from "next"
import Image from "next/image"
import localFont from "next/font/local"
import { BotaoAcessar } from "@/components/formacion/checkout"
import { VideoLeve } from "@/components/formacion/video"
import { FAQ, IMG, INCLUYE, N_FORMACION, NOTA_EL_PAIS, RECIBES, REGALOS, SOBRE_MARTIN, TERMOS, VIDEO_DEPOIMENTOS, type Item } from "@/components/formacion/conteudo"

/**
 * /formacion — página de vendas do Expert Trader (cópia de traderdelite.net, fundo grafite, Montserrat).
 * Negritos e cores dos destaques iguais à página oficial (02/12/2026):
 *   títulos de seção #00ad5c · títulos dos cards #20d681 · "con el trading" #39ffa2
 *   negritos da bio #00f7a5 · "Total $6.280" riscado em #ff0000 · "Valorado en…" riscado.
 * No mesmo domínio da jornada: quem jogou é reconhecido no "¡ACCEDER A LA FORMACIÓN!" e segue direto;
 * os demais preenchem nombre + WhatsApp antes de ir para a seleção de país (traderdelite.net/seleccionar-pais/).
 */
// Montserrat local (variável, 300–800, 38 KB) só nesta página. Não usa next/font/google: o layout geral já carrega
// a Montserrat de lá (400/700) e duas chamadas da mesma fonte quebram o build na Vercel (module-not-found).
const mont = localFont({ src: "./montserrat-latin-wght-normal.woff2", weight: "300 800", variable: "--font-mont", display: "swap" })

export const metadata: Metadata = {
  title: "Expert Trader | Martin Morales",
  description: "Aprende el método con el que personas comunes generan entre 500 y 2.000 USD mensuales con el trading.",
  robots: "noindex, nofollow",
}

const cta =
  "inline-flex min-h-14 w-full max-w-[19rem] sm:max-w-sm items-center justify-center rounded-xl bg-[#00D084] px-6 py-3 text-center text-[15px] font-extrabold tracking-wide text-black shadow-[0_0_30px_rgba(0,208,132,0.35)] transition hover:brightness-110 sm:text-base ft-pulsa"

/** **texto** → negrito (com a cor do destaque, quando houver). */
function Rico({ texto, cor }: { texto: string; cor?: string }) {
  return (
    <>
      {texto.split(/(\*\*[^*]+\*\*)/g).map((t, i) =>
        t.startsWith("**") ? (
          <b key={i} className="font-bold" style={cor ? { color: cor } : undefined}>{t.slice(2, -2)}</b>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  )
}

function Inscribirme() {
  return (
    <div className="mt-10 flex justify-center px-6 sm:px-8">
      <a href="#precios" className={cta}>¡QUIERO INSCRIBIRME!</a>
    </div>
  )
}

function Titulo({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mx-auto max-w-3xl scroll-mt-28 px-6 text-center sm:px-8 text-[26px] font-extrabold uppercase leading-tight text-[#00ad5c] sm:text-4xl">
      {children}
    </h2>
  )
}

function Cartoes({ itens }: { itens: Item[] }) {
  return (
    // Cartões mais estreitos e centralizados; o mockup fica num quadro com respiro (não encosta na borda do cartão).
    <div className="mx-auto mt-10 grid max-w-[22rem] gap-6 px-6 sm:max-w-5xl sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
      {itens.map((it, i) => (
        // Intercala dois tons: um mais claro com toque verde (brilho no topo) e um grafite escuro.
        <article
          key={it.titulo}
          className={`flex flex-col items-center overflow-hidden rounded-2xl border text-center ${
            i % 2 === 0
              ? "border-[#00D084]/25 bg-[#202623] bg-[radial-gradient(ellipse_at_top,rgba(0,208,132,0.14),transparent_65%)] shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
              : "border-white/[0.07] bg-[#121313]"
          }`}
        >
          {/* Mesmo quadro para todos (referência: card do Sistema Expert Trader): 66% da largura, ~56px em cima, ~60px até o título. */}
          <div className="w-full pb-3 pt-14">
            <div className="relative mx-auto aspect-square w-[66%] max-w-[220px]">
              <Image
                src={it.img}
                alt={it.titulo}
                fill
                sizes="220px"
                className="object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
                style={it.escala ? { transform: `scale(${it.escala})` } : undefined}
              />
            </div>
          </div>
          <div className="flex flex-1 flex-col items-center px-6 pb-7 pt-4">
            <h3 className="text-[17px] font-semibold uppercase leading-snug text-[#20d681]">{it.titulo}</h3>
            <p className="mt-3 flex-1 text-[15px] font-light leading-6 text-white">
              <Rico texto={it.texto} />
            </p>
            {it.valor && <p className="mt-4 text-[15px] font-light text-white line-through">{it.valor}</p>}
            {it.destaque && (
              <p className="mt-4 rounded-full border border-[#00D084]/40 bg-[#00D084]/10 px-4 py-1.5 text-[13px] font-semibold uppercase tracking-wide text-[#00D084]">
                {it.destaque}
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

/** Lista do que a pessoa recebe: alinhada à esquerda, check verde do mesmo tamanho, linhas finas separando. */
function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <div>
      <p className="flex items-baseline justify-between border-b border-[#00D084]/30 pb-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#00D084]">
        <span>{titulo}</span>
        <span className="text-zinc-500">{itens.length}</span>
      </p>
      <ul className="divide-y divide-white/[0.06]">
        {itens.map((it) => (
          <li key={it} className="flex items-start gap-3 py-2.5 text-[15px] leading-6 text-white">
            <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="#00D084" fillOpacity="0.16" />
              <path d="M6 10.4l2.6 2.6L14 7.6" fill="none" stroke="#00D084" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Formacion() {
  return (
    <main className={`${mont.variable} font-mont min-h-screen overflow-x-clip bg-[#141414] text-white`}>
      <style>{`.font-mont{font-family:var(--font-mont),Montserrat,sans-serif}
@keyframes ftpulso{0%,100%{transform:scale(1);box-shadow:0 0 30px rgba(0,208,132,.35),0 0 0 0 rgba(0,208,132,.55)}50%{transform:scale(1.035);box-shadow:0 0 38px rgba(0,208,132,.5),0 0 0 12px rgba(0,208,132,0)}}
.ft-pulsa{animation:ftpulso 1.8s ease-in-out infinite}.ft-pulsa:hover{animation-play-state:paused}
@keyframes ftpisca{0%,100%{opacity:1}50%{opacity:.35}}.ft-pisca{animation:ftpisca 1.2s ease-in-out infinite}
@keyframes ftbrilho{0%{transform:translateX(-120%) skewX(-20deg)}55%,100%{transform:translateX(320%) skewX(-20deg)}}
.ft-faixa{position:sticky;overflow:hidden}.ft-faixa::after{content:"";position:absolute;inset:0 auto 0 0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:ftbrilho 2.6s ease-in-out infinite;pointer-events:none}
@keyframes ftbate{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}.ft-bate{display:inline-block;animation:ftbate 1.3s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ft-pulsa,.ft-pisca,.ft-bate,.ft-faixa::after{animation:none}}`}</style>

      {/* Faixa fixa de urgência: acompanha a rolagem e leva aos preços */}
      <a
        href="#precios"
        className="ft-faixa sticky top-0 z-50 flex items-center justify-center gap-2 bg-[#d92d20] px-4 py-2.5 text-center text-[13px] font-bold leading-snug text-white shadow-[0_2px_16px_rgba(0,0,0,0.45)] transition hover:brightness-110 sm:text-[15px]"
      >
        <span className="ft-pisca inline-block h-2 w-2 shrink-0 rounded-full bg-white" aria-hidden />
        <span>
          Las becas con la bonificación de <b className="font-extrabold">500 USD</b> se están acabando. <span className="ft-bate ml-1 whitespace-nowrap underline underline-offset-2">¡Reserva la tuya!</span>
        </span>
      </a>

      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-8 sm:pt-14">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(0,208,132,0.18),transparent_65%)]" />
        <div className="relative mx-auto max-w-4xl px-6 text-center sm:px-8">
          <Image src={IMG.hero} alt="Expert Trader: todo lo que incluye" width={743} height={424} priority sizes="(min-width: 768px) 743px, 90vw" className="mx-auto h-auto w-full max-w-[19rem] sm:max-w-[640px]" />
          <h1 className="mx-auto mt-6 max-w-3xl text-[24px] font-normal leading-snug sm:text-4xl sm:leading-tight">
            Aprende <b className="font-bold">el método</b> con el que <b className="font-bold">personas comunes</b> generan entre{" "}
            <b className="font-bold">500 y 2.000 USD</b> mensuales <b className="font-bold text-[#39ffa2]">con el trading</b>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[17px] leading-7 text-white sm:text-lg">
            Un paso a paso real y probado, incluso por personas <b className="font-bold">sin conocimientos previos, con poco tiempo y capital</b>.
          </p>
        </div>
        <Inscribirme />
      </section>

      {/* Qué incluye — verde bem escuro (quebra depois do hero) */}
      <section className="border-t border-[#00D084]/10 bg-[linear-gradient(180deg,#0e1d17_0%,#121815_100%)] py-16">
        <Titulo>¿Qué incluye?</Titulo>
        <Cartoes itens={INCLUYE} />
        <Inscribirme />
      </section>

      {/* Regalos — quase preto, os cards se destacam */}
      <section className="border-t border-white/5 bg-[#0b0b0b] py-16">
        <Titulo>Comprando hoy de regalo:</Titulo>
        <Cartoes itens={REGALOS} />
        <Inscribirme />
      </section>

      {/* Inversión — brilho verde no centro (o bloco mais importante) */}
      <section className="border-t border-[#00D084]/10 bg-[#101412] bg-[radial-gradient(ellipse_at_center,rgba(0,208,132,0.16),transparent_70%)] py-16">
        <Titulo id="precios">Inversión de la formación</Titulo>
        <div className="mx-auto mt-10 max-w-[24rem] sm:max-w-3xl">
          <div className="mx-4 rounded-3xl border border-[#00D084]/40 bg-[#1c1c1c] px-5 py-9 text-center sm:mx-8 sm:px-10 shadow-[0_0_60px_rgba(0,208,132,0.12)] sm:p-10">
            <Image src={IMG.hero} alt="" width={584} height={333} sizes="(min-width: 640px) 584px, 90vw" className="mx-auto h-auto w-[88%] max-w-[520px]" />
            <h3 className="mt-6 text-[20px] font-bold uppercase leading-tight text-[#20d681] sm:text-[22px]">Si ingresas, recibes hoy</h3>
            <p className="mt-1 text-[14px] text-zinc-400">{RECIBES.length} recursos para empezar y no dejar de avanzar</p>
            <div className="mt-6 grid gap-6 text-left sm:grid-cols-2 sm:gap-8">
              <Lista titulo="La formación" itens={RECIBES.slice(0, N_FORMACION)} />
              <Lista titulo="Bonos de regalo" itens={RECIBES.slice(N_FORMACION)} />
            </div>
            <div className="mt-8 border-t border-white/10 pt-8">
              <p className="text-xl font-light uppercase text-white sm:text-2xl">
                Total: <s className="text-[#ff0000]">$6.280 USD</s>
              </p>
              <p className="text-xl font-light uppercase text-white sm:text-2xl">Precio final: $1.497 USD</p>
              <p className="mt-5 text-xl font-bold uppercase text-[#00D084] sm:text-2xl">Primeros 60</p>
              <p className="mt-1 text-5xl font-bold text-white sm:text-6xl">$ 997 USD</p>
              {/* Formas de pago antes del botón: cuotas y seña a la vista */}
              <div className="mx-auto mt-6 grid max-w-sm gap-2.5 sm:max-w-md sm:grid-cols-2">
                <p className="rounded-xl border border-[#00D084]/35 bg-[#00D084]/10 px-4 py-3 text-[15px] font-semibold text-white">💳 Pagá en hasta <span className="text-[#00D084]">12 cuotas</span></p>
                <p className="rounded-xl border border-[#00D084]/35 bg-[#00D084]/10 px-4 py-3 text-[15px] font-semibold text-white">📌 Reservá tu lugar con <span className="text-[#00D084]">100 USD</span></p>
              </div>
              <div className="mt-8 flex justify-center">
                <BotaoAcessar className={cta}>¡ACCEDER A LA FORMACIÓN!</BotaoAcessar>
              </div>
              {/* Garantía, pegada al precio */}
              <div className="mx-auto mt-6 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-9 w-9 shrink-0 text-[#00D084]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>
                <p className="text-[14px] leading-5 text-zinc-200"><b className="text-white">Garantía de 7 días.</b> Si la formación no es para vos, pedís el reembolso.</p>
              </div>
              <p className="mx-auto mt-4 max-w-sm text-sm text-zinc-300">
                Al comprar, aceptás nuestros{" "}
                <a href={TERMOS} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-white">Términos y Condiciones y la Política de Reembolso</a>.
              </p>
              <Image src={IMG.pagamentos} alt="Medios de pago: Mercado Pago, Visa, Mastercard, American Express, efectivo y transferencia" width={584} height={265} sizes="(min-width: 640px) 420px, 90vw" className="mx-auto mt-6 h-auto w-full max-w-[300px] sm:max-w-[380px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonios — grafite claro */}
      <section className="border-t border-white/5 bg-[#1c1d1d] py-16">
        <Titulo>Personas reales que <b>ya lo lograron</b></Titulo>
        <div className="mx-auto mt-10 max-w-[22rem] px-6 sm:max-w-3xl sm:px-8">
          <VideoLeve id={VIDEO_DEPOIMENTOS} titulo="Personas reales que ya lo lograron" />
        </div>
        <Inscribirme />
      </section>

      {/* Quién es Martín — verde escuro com brilho no topo */}
      <section className="border-t border-[#00D084]/10 bg-[#0d1813] bg-[radial-gradient(ellipse_at_top,rgba(0,208,132,0.12),transparent_60%)] py-16">
        <Titulo>¿Quién es Martín Morales y por qué te puede ayudar?</Titulo>
        <div className="mx-auto mt-10 grid max-w-[22rem] items-center gap-10 px-6 sm:max-w-5xl sm:px-8 md:grid-cols-2">
          <Image src={IMG.martin} alt="Martín Morales" width={800} height={753} sizes="(min-width: 768px) 480px, 90vw" className="mx-auto h-auto w-full max-w-md rounded-2xl" />
          <div className="space-y-4 text-center text-[16px] leading-7 text-white md:text-left">
            {SOBRE_MARTIN.map((p) => (
              <p key={p.slice(0, 24)}>
                <Rico texto={p} cor="#00f7a5" />
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Nota El País — volta ao grafite */}
      <section className="border-t border-white/5 bg-[#141414] py-16">
        <Titulo>Nota en diario uruguayo - El País</Titulo>
        <a href={NOTA_EL_PAIS} target="_blank" rel="noreferrer" className="group mx-auto mt-10 block max-w-[22rem] px-6 sm:max-w-md sm:px-8">
          <Image src={IMG.nota} alt="Nota sobre Martín Morales en el diario El País (Uruguay)" width={800} height={956} sizes="(min-width: 640px) 448px, 90vw" className="mx-auto h-auto w-full rounded-2xl border border-white/10 transition group-hover:border-[#00D084]/60" />
          <p className="mt-4 text-center text-sm font-semibold tracking-wide text-white">TOCA PARA ACCEDER A LA NOTA</p>
        </a>
        <Inscribirme />
      </section>

      {/* Preguntas frecuentes — preto, fecha a página */}
      <section className="border-t border-white/5 bg-[#0b0b0b] py-16">
        <Titulo>Preguntas frecuentes</Titulo>
        <div className="mx-auto mt-10 max-w-[24rem] space-y-3 px-4 sm:max-w-2xl sm:px-8">
          {FAQ.map((f) => (
            <details key={f.p} className="group rounded-2xl border border-white/10 bg-[#161717] px-5 py-4 open:border-[#00D084]/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[16px] font-semibold text-white [&::-webkit-details-marker]:hidden">
                {f.p}
                <span aria-hidden="true" className="text-2xl font-light leading-none text-[#00D084] transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-left text-[15px] font-light leading-6 text-zinc-200"><Rico texto={f.r} cor="#00f7a5" /></p>
            </details>
          ))}
        </div>
        <Inscribirme />
      </section>

      <footer className="border-t border-white/5 px-6 py-8 text-center text-xs text-zinc-500">
        © Trader de Elite · <a href={TERMOS} target="_blank" rel="noreferrer" className="underline underline-offset-2">Términos y Condiciones</a>
      </footer>
    </main>
  )
}

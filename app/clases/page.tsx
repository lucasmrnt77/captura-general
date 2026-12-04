import type { Metadata } from "next"
import Image from "next/image"
import localFont from "next/font/local"
import { ClasesApp } from "@/components/clases/clases-app"
import { AJUDA } from "@/components/clases/conteudo"
import { IMG, SOBRE_MARTIN } from "@/components/formacion/conteudo"

/**
 * /clases — página das aulas da Semana del Inversionista (cópia de traderdelite.net/clases, 04/12/2026).
 * Mesma ordem do original (ajuda, repetições, quem é Martín) com melhorias:
 *  - destaque com o estado de agora (próxima com horário no fuso da pessoa / AO VIVO / última repetição);
 *  - sorteo (/jornada) no lugar do "Enviar Palabra Clave" por WhatsApp, com as chances de quem já jogou;
 *  - cada aula muda sozinha de "Activar recordatorio" → "Entrar al vivo" → "Ver repetición";
 *  - barra fixa no celular com a ação principal; sem vídeo embutido (links leves para o YouTube).
 * Datas e links do YouTube: components/clases/conteudo.ts.
 */
const mont = localFont({ src: "../formacion/montserrat-latin-wght-normal.woff2", weight: "300 800", variable: "--font-mont", display: "swap" })

export const metadata: Metadata = {
  title: "Clases | La Semana del Inversionista",
  description: "Clases en vivo, repeticiones y sorteo de La Semana del Inversionista con Martín Morales.",
  robots: "noindex, nofollow",
}

export const revalidate = 60

function Rico({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(\*\*[^*]+\*\*)/g).map((t, i) =>
        t.startsWith("**") ? (
          <b key={i} className="font-bold text-[#00f7a5]">{t.slice(2, -2)}</b>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  )
}

const ajuda = "flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-center text-[14px] font-bold text-white transition hover:border-[#00D084]/70"

export default function ClasesPage() {
  return (
    <main className={`${mont.variable} min-h-screen bg-[#121312] pb-28 text-white sm:pb-16`} style={{ fontFamily: "var(--font-mont), Montserrat, system-ui, sans-serif" }}>
      <header className="mx-auto max-w-3xl px-6 pt-10 text-center sm:pt-14">
        <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-[#00D084]">La Semana del Inversionista</p>
        <h1 className="mt-3 text-[30px] font-extrabold uppercase leading-tight sm:text-5xl">Clases en vivo y repeticiones</h1>
        <p className="mx-auto mt-3 max-w-xl text-[16px] leading-7 text-white/75">
          Mirá las clases, ingresá la palabra clave de cada una y sumá chances para el sorteo.
        </p>
      </header>

      <ClasesApp agoraServidor={Date.now()} />

      {/* Material de apoyo (antes "Botones de ayuda") */}
      <section className="mx-auto mt-14 max-w-3xl px-6 sm:px-8">
        <h2 className="text-center text-[22px] font-extrabold uppercase text-[#00ad5c] sm:text-3xl">Material de apoyo</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <a href={AJUDA.doc} target="_blank" rel="noreferrer" className={ajuda}>📄 Descargar DOC de herramientas</a>
          <a href={AJUDA.presentaciones} target="_blank" rel="noreferrer" className={ajuda}>📊 Descargar presentaciones</a>
          <a href={AJUDA.whatsapp} target="_blank" rel="noreferrer" className={ajuda}>💬 Ayuda por WhatsApp</a>
        </div>
      </section>

      {/* Quién es Martín */}
      <section className="mt-16 bg-black/20 py-14">
        <h2 className="mx-auto max-w-3xl px-5 text-center text-[24px] font-extrabold uppercase leading-tight text-[#00ad5c] sm:text-4xl">
          ¿Quién es Martín Morales y por qué te puede ayudar?
        </h2>
        <div className="mx-auto mt-10 grid max-w-5xl items-center gap-10 px-6 sm:px-8 md:grid-cols-2">
          <Image src={IMG.martin} alt="Martín Morales" width={800} height={753} sizes="(min-width: 768px) 480px, 90vw" className="mx-auto h-auto w-full max-w-md rounded-2xl" />
          <div className="space-y-4 text-center text-[16px] leading-7 text-white md:text-left">
            {SOBRE_MARTIN.map((p) => (
              <p key={p.slice(0, 24)}>
                <Rico texto={p} />
              </p>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-3xl px-5 pt-10 text-center text-[12px] text-white/40">
        Martín Morales · Trader de Elite
      </footer>
    </main>
  )
}

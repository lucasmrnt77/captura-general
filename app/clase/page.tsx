import type { Metadata } from "next"
import Image from "next/image"

/**
 * /clase — página da primeira aula ao vivo (27/11/2026).
 * Só links diretos, sem redirecionador nem nada automático.
 * Para a próxima aula, trocar LINK_CLASE (e o grupo reserva, se mudar).
 */
const LINK_CLASE = "https://youtube.com/live/SLlCWOuDYvM"
const LINK_GRUPO_RESERVA = "https://chat.whatsapp.com/HsAzfbH01Bh8CwMkkyp8Bp?mode=gi_t"

export const metadata: Metadata = {
  title: "Primera clase en vivo | La Semana del Inversionista",
  description: "Activá el recordatorio de la primera clase en vivo y guardá el grupo reserva por si lo necesitás.",
  robots: "noindex, nofollow",
}

function Paso({ n, titulo, texto }: { n: string; titulo: string; texto: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#00D084] text-sm font-bold text-black">{n}</span>
      <div>
        <p className="text-base font-bold text-white md:text-lg">{titulo}</p>
        <p className="text-sm leading-relaxed text-zinc-300 md:text-base">{texto}</p>
      </div>
    </div>
  )
}

export default function ClasePage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="bg-[#00D084] px-4 py-3 text-center">
        <p className="text-xs font-bold tracking-wide text-black md:text-sm">LA SEMANA DEL INVERSIONISTA · PRIMERA CLASE EN VIVO</p>
      </div>

      <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-8 md:max-w-2xl md:py-14">
        <Image src="/images/logo-semana.png" alt="La Semana del Inversionista" width={220} height={80} className="mb-6 h-auto w-40 md:w-52" priority />

        <h1 className="text-center text-2xl font-bold leading-tight md:text-4xl">
          No te pierdas la <span className="text-[#00D084]">primera clase</span>
        </h1>
        <p className="mt-3 text-center text-sm text-zinc-300 md:text-lg">
          Hacé estos 2 pasos ahora y quedate tranquilo: vas a recibir el aviso cuando empiece la clase y vas a tener un grupo de respaldo.
        </p>

        {/* Botão 1 — aula */}
        <section className="mt-8 w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-5 md:p-7">
          <Paso
            n="1"
            titulo="Activá el recordatorio de la clase"
            texto='Tocá el botón, se abre YouTube. Ahí tocá "Notificarme" (la campanita 🔔) para que YouTube te avise en el momento en que la clase empieza. Desde ese mismo link vas a ver la clase en vivo.'
          />
          <a
            href={LINK_CLASE}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-full bg-[#00D084] px-6 py-4 text-center text-sm font-bold text-black transition-transform hover:scale-[1.02] md:text-base"
          >
            🔔 ACTIVAR RECORDATORIO DE LA CLASE
          </a>
          <p className="mt-3 text-center text-xs text-zinc-400 md:text-sm">Guardá este link: es el mismo para entrar a la clase cuando esté en vivo.</p>
        </section>

        {/* Botão 2 — grupo reserva */}
        <section className="mt-5 w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-5 md:p-7">
          <Paso
            n="2"
            titulo="Guardá el grupo reserva"
            texto="Si ya estás en tu grupo de WhatsApp del evento, seguí ahí. Este botón es solo por si te pasa algo con tu grupo actual (se cerró, no lo encontrás o saliste sin querer): entrá al grupo reserva y vas a seguir recibiendo los avisos y los links de las clases."
          />
          <a
            href={LINK_GRUPO_RESERVA}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#00D084] bg-transparent px-6 py-4 text-center text-sm font-bold text-[#00D084] transition-colors hover:bg-[#00D084] hover:text-black md:text-base"
          >
            💬 ENTRAR AL GRUPO RESERVA
          </a>
          <p className="mt-3 text-center text-xs text-zinc-400 md:text-sm">Solo si tuviste un problema con tu grupo. Si tu grupo funciona, no hace falta.</p>
        </section>

        <p className="mt-8 text-center text-xs text-zinc-500">© La Semana del Inversionista · Contenido educativo</p>
      </main>
    </div>
  )
}

import type { Metadata } from "next"
import { Press_Start_2P, Exo_2 } from "next/font/google"
import { JornadaApp } from "@/components/jornada/jornada-app"

/**
 * /jornada — gamificação das 4 aulas (dez/2026). Estilo retrô (arcade/kart).
 * Entra pelo botão "Clase" da página de aulas. ?demo=1 mostra o jogo com dados de exemplo (sem banco).
 */
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" })
const exo = Exo_2({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-exo", display: "swap" })

export const metadata: Metadata = {
  title: "Sorteo | La Semana del Inversionista",
  description: "Acumulá chances en cada clase para el sorteo de la cuenta con 25.000 USD.",
  robots: "noindex, nofollow",
}

export default function JornadaPage() {
  return (
    <div className={`${pixel.variable} ${exo.variable}`}>
      <JornadaApp />
    </div>
  )
}

import type { Metadata } from "next"
import { Exo_2 } from "next/font/google"
import { ChanceApp } from "@/components/chance-extra/chance-app"

/**
 * /chance-extra — chance adicional antes da Clase 1 (dez/2026).
 * Mesmo login da /jornada (cookie tde_jogador): quem entra aqui amanhã já cai logado na jornada,
 * com a chance contada. Visual simples, sem o estilo arcade.
 */
const exo = Exo_2({ subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" })

export const metadata: Metadata = {
  title: "Chance extra | La Semana del Inversionista",
  description: "Sumá una chance extra para el sorteo de la cuenta con 25.000 USD.",
  robots: "noindex, nofollow",
}

export default function ChanceExtraPage() {
  return (
    <div className={exo.className}>
      <ChanceApp />
    </div>
  )
}

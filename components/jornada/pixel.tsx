import type { ReactElement } from "react"

/**
 * Sprites em pixel art desenhados com <rect> (sem imagem: leve e nítido em qualquer tela).
 * Cada letra do desenho é uma cor da paleta; "." é transparente.
 */

export type Tom = "cor" | "cinza" | "vermelho" | "verde"

const PALETA: Record<string, string> = {
  Y: "#FFC83D", // ouro
  O: "#C98A12", // ouro escuro
  W: "#FFF4C7", // brilho
  B: "#8A5524", // madeira
  D: "#5A3414", // madeira escura
  G: "#00D084", // verde da marca
  E: "#007A4D", // verde escuro
  S: "#B8BEC6", // prata
  K: "#2A2A2A", // contorno
  R: "#FF5A5A", // vermelho
}

// cinza, verde e vermelho mantêm o desenho mudando só o tom
const CINZA: Record<string, string> = { Y: "#6B6B6B", O: "#4A4A4A", W: "#8E8E8E", B: "#4A4A4A", D: "#363636", G: "#6B6B6B", E: "#4A4A4A", S: "#7A7A7A", K: "#262626", R: "#6B6B6B" }
const VERDE: Record<string, string> = { Y: "#00D084", O: "#007A4D", W: "#B8FFE3", B: "#007A4D", D: "#004D30", G: "#00D084", E: "#007A4D", S: "#7FE8BF", K: "#0A2A1E", R: "#00D084" }
const VERMELHO: Record<string, string> = { Y: "#FF5A5A", O: "#B92B2B", W: "#FFB3B3", B: "#B92B2B", D: "#7A1515", G: "#FF5A5A", E: "#B92B2B", S: "#FF8A8A", K: "#3A1010", R: "#FF5A5A" }

export const SPRITES = {
  moeda: ["..YYYY..", ".YYWYYO.", "YYWYYYOY", "YYWYYYOY", "YYWYYYOY", "YYYYYYOY", ".YYYYOO.", "..YYYY.."],
  chave: ["........", ".YYY....", "YW.OY...", "Y...YYYY", "YO..Y.YO", ".YYY..Y.", "........", "........"],
  bloco: ["OOOOOOOO", "OYYYYYYO", "OYWWWYYO", "OYYYYWYO", "OYYYWYYO", "OYYYYYYO", "OYYYWYYO", "OOOOOOOO"],
  sino: ["...YY...", "..YWYY..", ".YWYYYY.", ".YWYYYO.", ".YYYYYO.", "YYYYYYOY", "........", "...OO..."],
  bau: ["..DDDDDD..", ".DBBBBBBD.", "DBBBBBBBBD", "DDDDYYDDDD", "DBBBYWBBBD", "DBBBBBBBBD", "DBBBBBBBBD", "DDDDDDDDDD"],
  bauAberto: [".YWY..YWY.", "..YWYYWY..", "DDDDDDDDDD", "DYYWYYWYYD", "DDDDYYDDDD", "DBBBYWBBBD", "DBBBBBBBBD", "DDDDDDDDDD"],
  cadeado: ["..SSSS..", ".S....S.", ".S....S.", "SSSSSSSS", "SSSKKSSS", "SSSKKSSS", "SSSSSSSS", "........"],
  trofeu: ["YYYYYYYY", "YWYYYYOY", ".YWYYOY.", "..YYYY..", "...YO...", "...YO...", "..YYOO..", ".OOOOOO."],
  estrela: ["...YY...", "...YY...", "YYYWYYYY", ".YWYYYO.", "..YYYO..", ".YYOOYY.", ".YO..OY.", "........"],
} as const

export type Sprite = keyof typeof SPRITES

export function Pixel({ nome, tom = "cor", tamanho = 32, className = "" }: { nome: Sprite; tom?: Tom; tamanho?: number; className?: string }) {
  const linhas = SPRITES[nome]
  const w = linhas[0].length
  const h = linhas.length
  const pal = tom === "cinza" ? CINZA : tom === "vermelho" ? VERMELHO : tom === "verde" ? VERDE : PALETA
  const rects: ReactElement[] = []
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      const c = linha[x]
      if (c !== ".") rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={pal[c] ?? "#000"} />)
    }
  })
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={tamanho}
      height={(tamanho * h) / w}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {rects}
    </svg>
  )
}

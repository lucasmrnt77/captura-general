/**
 * /clases — conteúdo da página das aulas (repetições + sorteo). Editar só aqui.
 *
 * Cada aula tem UM link do YouTube: o mesmo link serve para ativar o lembrete (antes),
 * assistir ao vivo (durante) e ver a repetição (depois) — o YouTube transforma o live em gravação.
 * Link vazio ("") → o botão mostra "Link disponible pronto".
 * inicio: horário de início em UTC. 20:00 de Montevideo = 23:00 UTC. null → "Fecha por confirmar".
 * img: arte da aula (public/images/clases, 484x740, já sem a borda verde da arte original). Sem img → cartão só com o número.
 * material: link para baixar o material da aula (Drive, PDF…). Aparece embaixo de "Ver repetición" quando a aula termina.
 *   Vazio ("") → o botão mostra "🔒 Material próximamente" (bloqueado).
 * presentacion: (opcional) link da apresentação da aula. Aparece embaixo do material.
 * O estado de cada aula (próxima / en vivo / repetición) muda sozinho pelo horário.
 */
export type Clase = { n: number; titulo: string; tema: string; inicio: string | null; youtube: string; img?: string; material: string; presentacion?: string; final?: boolean }

// Depois do início, por quanto tempo a aula aparece como "EN VIVO". 64 min → às 21:04 (UY) vira "Ver repetición"
// e a aula seguinte desbloqueia sozinha com "Activar recordatorio" (a 4 é a última, então só vira repetição).
export const DURACAO_VIVO_MIN = 64

export const CLASES: Clase[] = [
  { n: 1, titulo: "Clase 1", tema: "La oportunidad real para generar ingresos extras desde tu casa", inicio: "2026-12-07T23:00:00Z", youtube: "https://youtube.com/live/SLlCWOuDYvM", img: "/images/clases/clase-1.webp", material: "https://drive.google.com/file/d/1MHERcF38Io5m4ArMMXph42_7PHqODI1g/view?usp=drive_link" },
  { n: 2, titulo: "Clase 2", tema: "El método para generar 500 a 2.000 USD al mes", inicio: "2026-12-08T23:00:00Z", youtube: "https://youtube.com/live/sk8Yau6Z6ls", img: "/images/clases/clase-2.webp", material: "https://drive.google.com/file/d/1sDj6Z0ucYR4pDkRnTWlLOQ3nq6-iOMIt/view?usp=sharing", presentacion: "https://drive.google.com/file/d/1mmdG0bh34EMtvLBSm_W91mSruvT0KB9_/view?usp=drive_link" },
  { n: 3, titulo: "Clase 3", tema: "Cómo aplicar el método para generar ingresos recurrentes", inicio: "2026-12-09T23:00:00Z", youtube: "https://youtube.com/live/SvNc1EYdkyE", img: "/images/clases/clase-3.webp", material: "https://drive.google.com/file/d/1d3jCYemjx7zh1J6byAK_gkXQWFONivMH/view?usp=sharing", presentacion: "https://drive.google.com/file/d/1ouT31szhd1k1-X9Z7mi_UDC4pQqpJvYF/view?usp=sharing" },
  { n: 4, titulo: "Clase 4", tema: "Cómo personas comunes aplicaron el método y cambiaron su vida", inicio: "2026-12-10T23:00:00Z", youtube: "https://youtube.com/live/MlV9YFIcBL8", img: "/images/clases/clase-4.webp", material: "", final: true },
]

export const AJUDA = {
  doc: "https://drive.google.com/file/d/1dSVEJARI1-2Bgt4hAHjZb-9SkRf8l_F9/view?usp=sharing",
  presentaciones: "https://traderdelite.net/presentacioneslaunicaruta/",
  whatsapp: "https://wa.me/59899562800?text=Hola%2C%20necesito%20ayuda%20con%20las%20clases",
  grupoRespaldo: "https://links.traderdelite.net/rec", // grupo novo para quem teve o grupo suspenso
}

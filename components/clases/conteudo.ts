/**
 * /clases — conteúdo da página das aulas (repetições + sorteo). Editar só aqui.
 *
 * Cada aula tem UM link do YouTube: o mesmo link serve para ativar o lembrete (antes),
 * assistir ao vivo (durante) e ver a repetição (depois) — o YouTube transforma o live em gravação.
 * Link vazio ("") → o botão mostra "Link disponible pronto".
 * inicio: horário de início em UTC. 20:00 de Montevideo = 23:00 UTC. null → "Fecha por confirmar".
 * O estado de cada aula (próxima / en vivo / repetición) muda sozinho pelo horário.
 */
export type Clase = { n: number; titulo: string; tema: string; inicio: string | null; youtube: string; final?: boolean }

export const DURACAO_VIVO_MIN = 150 // depois do início, por quanto tempo a aula aparece como "EN VIVO"

export const CLASES: Clase[] = [
  { n: 1, titulo: "Clase 1", tema: "", inicio: "2026-12-08T23:00:00Z", youtube: "" },
  { n: 2, titulo: "Clase 2", tema: "", inicio: "2026-12-09T23:00:00Z", youtube: "" },
  { n: 3, titulo: "Clase 3", tema: "", inicio: "2026-12-10T23:00:00Z", youtube: "" },
  { n: 4, titulo: "Clase 4", tema: "", inicio: null, youtube: "", final: true },
]

export const AJUDA = {
  doc: "https://drive.google.com/file/d/1dSVEJARI1-2Bgt4hAHjZb-9SkRf8l_F9/view?usp=sharing",
  presentaciones: "https://traderdelite.net/presentacioneslaunicaruta/",
  whatsapp: "https://wa.me/59899562800?text=Hola%2C%20necesito%20ayuda%20con%20las%20clases",
}

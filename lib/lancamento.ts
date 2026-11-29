/**
 * Configuração das páginas de teste do lançamento (captura /v1–/v3 e gracias /gracias-v1–/gracias-v3).
 * Nomenclatura única (igual na Trader e no painel): /v1, /v2, /v3… e /gracias-v1, /gracias-v2…
 *
 * - Captura: a divisão entre /v1, /v2 e /v3 é feita pelo link do painel
 *   (aba Links → um link com 3 destinos e a porcentagem de cada um).
 * - Gracias: sorteada aqui, no envio do formulário, pelos pesos abaixo.
 *   A mesma pessoa recebe sempre a mesma gracias durante a sessão.
 * - Tudo vai para o Painel Sendflow (base principal); a planilha só espelha o painel.
 * - Teste: abra a página com ?tde_teste=1 — os eventos vão para "Eventos de teste"
 *   na Meta e o lead cai no lançamento "teste-paginas" do painel (não suja os reais).
 */
export const PAINEL_URL = (process.env.NEXT_PUBLIC_PAINEL_URL || "https://painel.traderdelite.net").replace(/\/+$/, "")
/**
 * 27/11/2026: links DIRETOS dos grupos, sem redirecionador e sem variável da Vercel (decisão Martín/Lucas:
 * nada automático que a Meta possa ver como anormal). Botão principal: link A ou B, 50% cada (a mesma
 * pessoa recebe sempre o mesmo na sessão). Trocar os links aqui quando um grupo encher.
 */
export const LINKS_GRUPO_GERAL = ["https://chat.whatsapp.com/BGgomVqQn5M3jtAQnVKxuc", "https://chat.whatsapp.com/IEHOOq9TdkHBzj7YWo0efP"] // 29/11/2026: #024 -> BGgom
export const LINK_GRUPO_GERAL = LINKS_GRUPO_GERAL[0]
export function linkGrupoGeral(): string {
  const chave = "tde_grupo_geral"
  try {
    const salvo = sessionStorage.getItem(chave)
    if (salvo && LINKS_GRUPO_GERAL.includes(salvo)) return salvo
  } catch {}
  const link = LINKS_GRUPO_GERAL[Math.random() < 0.5 ? 0 : 1]
  try {
    sessionStorage.setItem(chave, link)
  } catch {}
  return link
}
export const LANCAMENTO_TESTE = "teste-paginas"

export type OpcaoPeso = { path: string; peso: number }

/** Pesos das páginas de gracias (somam 100). Para tirar uma do teste, peso 0. */
export const GRACIAS_TESTE: OpcaoPeso[] = [
  // 28/10/2026: teste das gracias encerrado — todos vão para a /gracias-v1 (uma pergunta por vez)
  { path: "/gracias-v1", peso: 100 },
  { path: "/gracias-v2", peso: 0 },
  { path: "/gracias-v3", peso: 0 },
]

/** Sorteio pelo peso. `r` entre 0 e 1 (parâmetro só para os testes). */
export function sortearPorPeso(opcoes: OpcaoPeso[], r: number = Math.random()): string {
  const validas = opcoes.filter((o) => o.peso > 0)
  if (validas.length === 0) return opcoes[0]?.path ?? "/gracias-v1"
  const total = validas.reduce((t, o) => t + o.peso, 0)
  let alvo = r * total
  for (const o of validas) {
    if (alvo < o.peso) return o.path
    alvo -= o.peso
  }
  return validas[validas.length - 1].path
}

const CHAVE_GRACIAS = "tde_gracias"

/** Gracias da pessoa: sorteada uma vez e mantida na sessão (reenvio do formulário = mesma página). */
export function graciasDaPessoa(): string {
  const validas = new Set(GRACIAS_TESTE.filter((o) => o.peso > 0).map((o) => o.path))
  try {
    const salva = sessionStorage.getItem(CHAVE_GRACIAS)
    if (salva && validas.has(salva)) return salva
  } catch {}
  const nova = sortearPorPeso(GRACIAS_TESTE)
  try {
    sessionStorage.setItem(CHAVE_GRACIAS, nova)
  } catch {}
  return nova
}

export function modoTeste(): boolean {
  if (typeof window === "undefined") return false
  try {
    return new URLSearchParams(window.location.search).get("tde_teste") === "1"
  } catch {
    return false
  }
}

/** Avisa o painel que a página foi aberta (1 vez por sessão por landing). Nunca trava a página. */
export function avisarVisita(landing: string) {
  if (typeof window === "undefined") return
  const chave = `tde_visita:${landing}`
  try {
    if (sessionStorage.getItem(chave)) return
    sessionStorage.setItem(chave, "1")
  } catch {}
  const corpo: Record<string, string> = { landing }
  const vid = novaVisita()
  if (vid) corpo.visita = vid
  const campanha = campanhaDaUrl()
  if (campanha) corpo.campanha = campanha
  if (vid && !modoTeste()) acompanharVisita(vid)
  if (modoTeste()) corpo.lancamento = LANCAMENTO_TESTE
  try {
    // text/plain + no-cors: o navegador não precisa de pré-verificação (CORS) e a página não espera
    void fetch(`${PAINEL_URL}/api/visita`, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(corpo),
    }).catch(() => {})
  } catch {}
}

/**
 * Medição precisa (06/11/2026): cada visita ganha um código, enviado ao painel junto com a visita e gravado
 * no cookie tde_vid; a inscrição feita depois leva o mesmo código (lib/painel.ts). Assim a conversão é
 * medida pessoa a pessoa, com o país, a página e a campanha da própria visita.
 */
export const COOKIE_VISITA = "tde_vid"

function novaVisita(): string | null {
  try {
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
            (Number(c) ^ ((Math.random() * 16) >> (Number(c) / 4))).toString(16),
          )
    document.cookie = `${COOKIE_VISITA}=${id}; path=/; max-age=86400; SameSite=Lax; Secure`
    return id
  } catch {
    return null
  }
}

function campanhaDaUrl(): string | null {
  try {
    const c = new URLSearchParams(window.location.search).get("utm_campaign")
    return c ? c.slice(0, 200) : null
  } catch {
    return null
  }
}

/**
 * Comportamento na página (06/11/2026): quando a pessoa sai ou troca de aba, avisa o painel quanto tempo ficou
 * com a aba visível, até onde rolou, se tocou no formulário e quanto a página levou para abrir.
 * Separa "headline não prende" (sai em menos de 5 s) de "página não convence" e de "formulário trava".
 * sendBeacon: não atrasa a saída nem a página. Nunca lança erro.
 */
function acompanharVisita(vid: string) {
  try {
    let visivelMs = 0
    let desde = document.visibilityState === "visible" ? performance.now() : -1
    let rolagem = 0
    let formulario = false
    // Rolagem de qualquer formato de página: a janela ou um contêiner grande que role (06/11/2026)
    const pctDe = (topo: number, total: number, visivel: number) => {
      const alto = total - visivel
      return alto > 0 ? Math.round((100 * topo) / alto) : 0
    }
    const medirRolagem = (e?: Event) => {
      const doc = (document.scrollingElement || document.documentElement) as HTMLElement
      const topo = Math.max(window.scrollY || 0, doc.scrollTop || 0, document.body?.scrollTop || 0)
      let p = pctDe(topo, Math.max(doc.scrollHeight, document.body?.scrollHeight || 0), window.innerHeight)
      const el = e?.target
      if (el instanceof HTMLElement && el.clientHeight >= window.innerHeight * 0.5) p = Math.max(p, pctDe(el.scrollTop, el.scrollHeight, el.clientHeight))
      if (p > rolagem) rolagem = Math.min(p, 100)
    }
    const carregamento = () => {
      const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      const v = n ? Math.round(n.domContentLoadedEventEnd || n.responseEnd) : 0
      return v > 0 ? v : null
    }
    const enviar = () => {
      if (desde >= 0) {
        visivelMs += performance.now() - desde
        desde = -1
      }
      medirRolagem()
      enviarAgora()
    }
    function enviarAgora() {
      const corpo = JSON.stringify({ visita: vid, segundos: Math.round(visivelMs / 1000), rolagem, formulario, carregamento: carregamento() })
      try {
        if (!navigator.sendBeacon?.(`${PAINEL_URL}/api/visita/tempo`, new Blob([corpo], { type: "text/plain" }))) {
          void fetch(`${PAINEL_URL}/api/visita/tempo`, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: corpo }).catch(() => {})
        }
      } catch {}
    }
    document.addEventListener("scroll", medirRolagem, { passive: true, capture: true })
    // Garantia: manda também com 5 s, 15 s e 60 s de página aberta (alguns navegadores de app fecham sem avisar)
    for (const s of [5, 15, 60]) {
      window.setTimeout(() => {
        if (document.visibilityState !== "visible" || desde < 0) return
        visivelMs += performance.now() - desde
        desde = performance.now()
        medirRolagem()
        enviarAgora()
      }, s * 1000)
    }
    document.addEventListener("focusin", (e) => {
      const el = e.target as HTMLElement | null
      if (el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) formulario = true
    })
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") enviar()
      else desde = performance.now()
    })
    window.addEventListener("pagehide", () => {
      if (desde >= 0) enviar()
    })
  } catch {}
}

/** Botão "Entrar al grupo alternativo" (20/11/2026): funil próprio no redirecionador com 2 grupos de reserva (#24 e #26), alternando. */
export const LINK_GRUPO_RESERVA = "https://chat.whatsapp.com/JkCFhJlYcRsF2rixiv3Nci" // 28/11/2026: link direto fixo do grupo reserva

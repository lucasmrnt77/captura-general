import { NextResponse } from "next/server"

/**
 * /api/checkout — checkout da página /formacion (antes da seleção de país/pagamento).
 * Guarda nombre + WhatsApp no painel para os closers recuperarem quem não comprar.
 * - GET: diz se a pessoa já é conhecida (cookie da jornada ou de um checkout anterior). Não toca no banco.
 * - POST { telefono?, nombre?, origem }: registra. Sem telefono, usa o cookie.
 * Variáveis (já existentes): PAINEL_CAPTURA_URL e PAINEL_CAPTURA_TOKEN.
 */
export const dynamic = "force-dynamic"

const COOKIE_CLIENTE = "tde_cliente"
const COOKIE_JORNADA = "tde_jogador"
const DIAS = 60

function lerCookie(req: Request, nome: string): string | null {
  const m = new RegExp(`(?:^|;\\s*)${nome}=(\\d{10,15})`).exec(req.headers.get("cookie") ?? "")
  return m ? m[1] : null
}

export async function GET(req: Request) {
  const conhecido = !!(lerCookie(req, COOKIE_CLIENTE) || lerCookie(req, COOKIE_JORNADA))
  return NextResponse.json({ conhecido }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(req: Request) {
  let b: Record<string, unknown> = {}
  try {
    b = (await req.json()) as Record<string, unknown>
  } catch {
    /* corpo vazio: tenta pelo cookie */
  }
  const doCorpo = String(b.telefono ?? "").replace(/\D/g, "")
  const cookieJornada = lerCookie(req, COOKIE_JORNADA)
  const tel = /^\d{10,15}$/.test(doCorpo) ? doCorpo : lerCookie(req, COOKIE_CLIENTE) || cookieJornada
  if (!tel) return NextResponse.json({ ok: false, erro: "sem_telefone" }, { status: 400 })

  const origem = b.origem === "popup" ? "popup" : cookieJornada === tel ? "jornada" : "automatico"
  const nombre = String(b.nombre ?? "").trim().slice(0, 80)

  const base = process.env.PAINEL_CAPTURA_URL
  const token = process.env.PAINEL_CAPTURA_TOKEN
  let ok = false
  if (base && token) {
    try {
      const r = await fetch(`${base.replace(/\/+$/, "")}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-token": token },
        body: JSON.stringify({ telefono: tel, nombre, origem }),
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      })
      ok = r.ok
    } catch (e) {
      console.error("[checkout] painel indisponível", e)
    }
  }

  const res = NextResponse.json({ ok }, { headers: { "Cache-Control": "no-store" } })
  res.cookies.set(COOKIE_CLIENTE, tel, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: DIAS * 86400 })
  return res
}

import { NextResponse } from "next/server"

/**
 * /api/jornada — ponte entre a página /jornada e o painel (gamificação das aulas, dez/2026).
 * O login é o telefone, guardado num cookie httpOnly (tde_jogador) por 60 dias:
 * nas aulas seguintes a pessoa cai direto no painel, sem digitar o número de novo.
 * A palavra-chave e a resposta certa ficam no painel (banco): nunca passam por aqui.
 * Variáveis (já existentes): PAINEL_CAPTURA_URL e PAINEL_CAPTURA_TOKEN.
 */
export const dynamic = "force-dynamic"

const COOKIE = "tde_jogador"
const DIAS = 60

function lerCookie(req: Request): string | null {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d{8,15})`).exec(req.headers.get("cookie") ?? "")
  return m ? m[1] : null
}

async function painel(corpo: Record<string, unknown>) {
  const base = process.env.PAINEL_CAPTURA_URL
  const token = process.env.PAINEL_CAPTURA_TOKEN
  if (!base || !token) return { ok: false, erro: "sem_configuracao" }
  try {
    const r = await fetch(`${base.replace(/\/+$/, "")}/jornada`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-token": token },
      body: JSON.stringify(corpo),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })
    return (await r.json()) as Record<string, unknown>
  } catch (e) {
    console.error("[jornada] painel indisponível", e)
    return { ok: false, erro: "indisponivel" }
  }
}

function responder(dados: Record<string, unknown>, telefone?: string | null, limpar = false) {
  const res = NextResponse.json(dados, { headers: { "Cache-Control": "no-store" } })
  if (telefone) {
    res.cookies.set(COOKIE, telefone, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: DIAS * 86400 })
  } else if (limpar) {
    res.cookies.set(COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 })
  }
  return res
}

/** GET: estado de quem já entrou (cookie). Sem cookie → sem_login. */
export async function GET(req: Request) {
  const tel = lerCookie(req)
  if (!tel) return responder({ ok: false, erro: "sem_login" })
  // ?extra=<slug>: estado de uma chance extra (página /chance-extra), com o mesmo login
  const extra = new URL(req.url).searchParams.get("extra")
  const r = extra
    ? await painel({ acao: "extra_estado", telefono: tel, slug: extra.slice(0, 40) })
    : await painel({ acao: "estado", telefono: tel })
  if (r.erro === "nao_entrou" || r.erro === "telefone_invalido") return responder({ ok: false, erro: "sem_login" }, null, true)
  // Renova o cookie a cada visita (mais 60 dias a partir de agora)
  return responder(r, r.ok ? tel : null)
}

/** POST { acao: "entrar", telefono } | { acao: "perfil", edad, genero } | { acao: "etapa", aula, etapa, valor } | { acao: "extra", slug, valor } | { acao: "salir" } */
export async function POST(req: Request) {
  let b: Record<string, unknown> = {}
  try {
    b = (await req.json()) as Record<string, unknown>
  } catch {
    return responder({ ok: false, erro: "corpo_invalido" })
  }
  const acao = String(b.acao ?? "")

  if (acao === "salir") return responder({ ok: true }, null, true)

  // Login: o número já jogou? Devolve só o primeiro nome (para preencher e travar o campo). Não cria conta nem cookie.
  if (acao === "consultar") {
    const tel = String(b.telefono ?? "").replace(/\D/g, "")
    if (!/^\d{10,15}$/.test(tel)) return responder({ ok: false, erro: "telefone_invalido" })
    const r = await painel({ acao: "consultar", telefono: tel })
    return responder({ ok: !!r.ok, existe: !!r.existe, nome: typeof r.nome === "string" ? r.nome : null })
  }

  if (acao === "entrar") {
    const tel = String(b.telefono ?? "").replace(/\D/g, "")
    if (!/^\d{10,15}$/.test(tel)) return responder({ ok: false, erro: "telefone_invalido" })
    const nombre = String(b.nombre ?? "").trim().slice(0, 80)
    const r = await painel({ acao: "entrar", telefono: tel, nombre })
    return responder(r, r.ok ? tel : null)
  }

  const tel = lerCookie(req)
  if (!tel) return responder({ ok: false, erro: "sem_login" })

  if (acao === "perfil") return responder(await painel({ acao: "perfil", telefono: tel, edad: b.edad, genero: b.genero }))
  if (acao === "extra") {
    return responder(await painel({ acao: "extra", telefono: tel, slug: String(b.slug ?? "").slice(0, 40), valor: b.valor }))
  }
  if (acao === "etapa") {
    return responder(await painel({ acao: "etapa", telefono: tel, aula: b.aula, etapa: b.etapa, valor: b.valor }))
  }
  return responder({ ok: false, erro: "acao_invalida" })
}

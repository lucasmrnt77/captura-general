/**
 * Login da jornada compartilhado com a /chance-extra: países do seletor e a cópia do login no aparelho.
 * O login de verdade é o cookie httpOnly "tde_jogador" (/api/jornada), válido no domínio inteiro:
 * quem entra numa página já cai logado na outra.
 */
/* ───────────────────────── países (mesmos da página de captura) ───────────────────────── */
export const PAISES = [
  { code: "UY", name: "Uruguay", dial: "+598", flag: "\u{1F1FA}\u{1F1FE}", placeholder: "Ej: 099 860 811" },
  { code: "AR", name: "Argentina", dial: "+54", flag: "\u{1F1E6}\u{1F1F7}", placeholder: "Ej: 11 1111 1111" },
  { code: "BR", name: "Brasil", dial: "+55", flag: "\u{1F1E7}\u{1F1F7}", placeholder: "11 98765 4321" },
  { code: "CL", name: "Chile", dial: "+56", flag: "\u{1F1E8}\u{1F1F1}", placeholder: "9 8765 4321" },
  { code: "PY", name: "Paraguay", dial: "+595", flag: "\u{1F1F5}\u{1F1FE}", placeholder: "981 234567" },
  { code: "MX", name: "México", dial: "+52", flag: "\u{1F1F2}\u{1F1FD}", placeholder: "55 1234 5678" },
  { code: "CO", name: "Colombia", dial: "+57", flag: "\u{1F1E8}\u{1F1F4}", placeholder: "300 123 4567" },
  { code: "PE", name: "Perú", dial: "+51", flag: "\u{1F1F5}\u{1F1EA}", placeholder: "987 654 321" },
  { code: "EC", name: "Ecuador", dial: "+593", flag: "\u{1F1EA}\u{1F1E8}", placeholder: "99 123 4567" },
  { code: "VE", name: "Venezuela", dial: "+58", flag: "\u{1F1FB}\u{1F1EA}", placeholder: "412 123 4567" },
  { code: "US", name: "Estados Unidos", dial: "+1", flag: "\u{1F1FA}\u{1F1F8}", placeholder: "202 555 0123" },
  { code: "ES", name: "España", dial: "+34", flag: "\u{1F1EA}\u{1F1F8}", placeholder: "612 34 56 78" },
]

/* Cópia do login no aparelho (além do cookie): se o cookie some, a página entra sozinha de novo. */
const CHAVE_LOGIN = "jornada_login"
export function salvarLogin(tel: string, nome?: string | null) {
  try {
    localStorage.setItem(CHAVE_LOGIN, JSON.stringify({ tel, nome: nome ?? null }))
  } catch {}
}
export function lerLogin(): { tel: string; nome: string | null } | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_LOGIN) ?? "null")
    return v && /^\d{10,15}$/.test(String(v.tel)) ? { tel: String(v.tel), nome: v.nome ? String(v.nome) : null } : null
  } catch {
    return null
  }
}
export function esquecerLogin() {
  try {
    localStorage.removeItem(CHAVE_LOGIN)
  } catch {}
}


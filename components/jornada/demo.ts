import type { Aula, Estado, StatusEtapa } from "./tipos"

/** Interface comum: API real (/api/jornada) ou demonstração (?demo=1, tudo no navegador). */
export type Api = {
  estado: () => Promise<Estado>
  acao: (corpo: Record<string, unknown>) => Promise<Estado>
}

/**
 * Demonstração: mesmo comportamento do banco, sem gravar nada.
 * Palavra-chave da aula 1: "teste". Número terminado em 0 = não inscrito (pede idade e gênero).
 */
export function criarDemo(): Api {
  const h = 3600_000
  const agora = Date.now()
  const conteudo = [
    { titulo: "Clase 1", libera: agora - 2 * h, fecha: agora + 6 * 24 * h, palavra: "teste", pergunta: "¿Qué hace un trader?", opcoes: ["Compra y vende activos en el mercado financiero", "Repara computadoras", "Diseña páginas web"], correta: 0, link: "https://youtube.com", rotulo: "ACTIVAR NOTIFICACION DE LA CLASE 2" },
    { titulo: "Clase 2", libera: agora + 26 * h + 754_000, fecha: agora + 50 * h, palavra: "", pergunta: null, opcoes: [], correta: 0, link: null, rotulo: "ACTIVAR NOTIFICACION DE LA CLASE 3" },
    { titulo: "Clase 3", libera: agora + 50 * h, fecha: agora + 74 * h, palavra: "", pergunta: null, opcoes: [], correta: 0, link: null, rotulo: "ACTIVAR NOTIFICACION DE LA CLASE 4" },
    { titulo: "Clase 4", libera: agora + 74 * h, fecha: agora + 140 * h, palavra: "", pergunta: null, opcoes: [], correta: 0, link: null, rotulo: "ABRIR EL TESORO" },
  ]
  // Prazos da aula 1 na demo: pergunta 25 min, aviso 40 min. Nas outras: pergunta 2 h depois do início; aviso 19:30 do dia da próxima (aqui: 30 min antes).
  const prazoPergunta = (i: number) => (i === 0 ? agora + 25 * 60_000 : conteudo[i].libera + 2 * h)
  const prazoAviso = (i: number) => (i === 0 ? agora + 40 * 60_000 : i < 3 ? conteudo[i + 1].libera - 30 * 60_000 : null)
  const feito: Record<string, { ponto: boolean; resposta: string }> = {}
  const erros: Record<number, number> = {}
  let logado = false
  let nome: string | null = null
  let telefone: string | null = null
  let perfil = true

  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "")

  const montar = (): Estado => {
    const t = Date.now()
    const aulas: Aula[] = conteudo.map((c, i) => {
      const liberada = t >= c.libera
      const fechada = t >= c.fecha
      return {
        aula: i + 1,
        titulo: c.titulo,
        libera_em: new Date(c.libera).toISOString(),
        fecha_em: new Date(c.fecha).toISOString(),
        pergunta_fecha_em: new Date(prazoPergunta(i)).toISOString(),
        aviso_fecha_em: prazoAviso(i) ? new Date(prazoAviso(i)!).toISOString() : null,
        estado: !liberada ? "bloqueada" : fechada ? "fechada" : "aberta",
        pergunta: liberada ? c.pergunta : null,
        opcoes: liberada ? c.opcoes : [],
        link_etapa3: liberada ? c.link : null,
        rotulo_etapa3: c.rotulo,
        etapas: [1, 2, 3].map((e) => {
          const f = feito[`${i + 1}-${e}`]
          const venceu = (e === 2 && t >= prazoPergunta(i)) || (e === 3 && prazoAviso(i) !== null && t >= prazoAviso(i)!)
          const status: StatusEtapa = f ? (f.ponto ? "ganho" : "perdido") : fechada || venceu ? "perdido" : "pendente"
          return { etapa: e, status, resposta: e === 2 && f ? f.resposta : null }
        }),
      }
    })
    const pontos = Object.values(feito).filter((f) => f.ponto).length
    return { ok: true, agora: new Date(t).toISOString(), inscrito: perfil, nome, telefone, precisa_perfil: !perfil, pontos, total: 12, aulas, premio: null, social: {
        jogadores: 1240,
        completos: { "1": 860 },
        distribuicao: { "0": 310, "1": 260, "2": 240, "3": 230, "4": 90, "5": 60, "6": 50 },
        eventos: [
          ["Lucía", "AR", 1, 3, 1], ["Martín", "UY", 1, 2, 2], ["Sofía", "AR", 1, 1, 4], ["Diego", "UY", 1, 3, 7],
          ["Valentina", "AR", 1, 2, 9], ["Joaquín", "CL", 1, 1, 12], ["Camila", "UY", 1, 2, 15],
        ].map(([nome, pais, aula, etapa, min]) => ({ nome: String(nome), pais: String(pais), aula: Number(aula), etapa: Number(etapa), em: new Date(agora - Number(min) * 60_000).toISOString() })),
      } }
  }

  const espera = () => new Promise((r) => setTimeout(r, 250))

  return {
    async estado() {
      await espera()
      return logado ? montar() : { ok: false, erro: "sem_login" }
    },
    async acao(b) {
      await espera()
      if (b.acao === "salir") {
        logado = false
        return { ok: true }
      }
      // demo: números terminados em 11 "já jogaram" (nome preenchido e travado)
      if (b.acao === "consultar") {
        const ja = String(b.telefono ?? "").endsWith("11")
        return { ok: true, existe: ja, nome: ja ? "Lucas" : null } as unknown as Estado
      }
      if (b.acao === "entrar") {
        logado = true
        nome = String(b.nombre ?? "") || null
        telefone = String(b.telefono ?? "") || null
        perfil = !String(b.telefono ?? "").endsWith("0")
        return montar()
      }
      if (b.acao === "perfil") {
        perfil = true
        return montar()
      }
      if (b.acao === "etapa") {
        const aula = Number(b.aula)
        const etapa = Number(b.etapa)
        const c = conteudo[aula - 1]
        if (!c || Date.now() < c.libera) return { ok: false, erro: "bloqueada" }
        const chave = `${aula}-${etapa}`
        let ponto = true
        if (etapa === 1 && !feito[chave] && norm(String(b.valor ?? "")) !== norm(c.palavra)) {
          erros[aula] = (erros[aula] ?? 0) + 1
          if (erros[aula] < 3) return { ok: false, erro: "tente_de_novo", restantes: 3 - erros[aula] }
          feito[chave] = { ponto: false, resposta: String(b.valor ?? "") }
          return { ...montar(), ok: false, erro: "sem_tentativas", restantes: 0 }
        }
        if (etapa === 2 && Date.now() >= prazoPergunta(aula - 1)) return { ...montar(), ok: false, erro: "pergunta_encerrada" }
        const pa = prazoAviso(aula - 1)
        if (etapa === 3 && pa !== null && Date.now() >= pa) return { ...montar(), ok: false, erro: "aviso_encerrado" }
        if (etapa === 2) ponto = Number(b.valor) === c.correta
        const novo = !feito[chave]
        if (novo) feito[chave] = { ponto, resposta: String(b.valor ?? "") }
        return { ...montar(), acao: { aula, etapa, ponto: ponto && novo, novo } }
      }
      return { ok: false, erro: "acao_invalida" }
    },
  }
}

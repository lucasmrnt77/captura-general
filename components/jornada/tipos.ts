export type StatusEtapa = "ganho" | "perdido" | "pendente"

export type Etapa = { etapa: number; status: StatusEtapa; resposta: string | null; pontos?: number } // pontos: chances que a etapa vale (Clase 4: palabra 5, pergunta 1)

export type Aula = {
  aula: number
  titulo: string
  libera_em: string
  fecha_em: string | null
  pergunta_fecha_em?: string | null
  aviso_fecha_em?: string | null
  palavra_libera_em?: string | null // palavra-chave só a partir daqui (aula 4: domingo, na live do sorteo)
  estado: "bloqueada" | "aberta" | "fechada"
  pergunta: string | null
  opcoes: string[]
  link_etapa3: string | null
  rotulo_etapa3: string | null
  etapa3_palavra?: boolean // etapa 3 é uma palavra-chave extra (ex.: "Profit" na Clase 4) em vez do aviso
  etapas: Etapa[]
}

export type Evento = { nome: string; pais: string | null; aula: number; etapa: number; em: string }

export type Estado = {
  ok: boolean
  erro?: string
  agora?: string
  inscrito?: boolean
  nome?: string | null
  telefone?: string | null
  precisa_perfil?: boolean
  pontos?: number
  total?: number
  aulas?: Aula[]
  premio?: string | null
  social?: {
    jogadores: number
    completos: Record<string, number>
    distribuicao?: Record<string, number> // {"<chances>": jogadores}
    eventos?: Evento[]
  } | null
  acao?: { aula: number; etapa: number; ponto: boolean; novo: boolean; pontos?: number }
  restantes?: number // tentativas que sobram na palavra-chave (erro tente_de_novo)
}

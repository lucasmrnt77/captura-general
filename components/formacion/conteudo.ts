/**
 * Conteúdo da página de vendas do Expert Trader (cópia de traderdelite.net, 01/12/2026).
 * As imagens continuam no WordPress e passam pelo otimizador da Vercel (next/image).
 * Destaques: **texto** = negrito (na bio e nos cards, igual à página oficial).
 * Corrigidos só erros de digitação óbvios (Platinuim → Platinum, Aritificial, presición, desiciones)
 * e o título repetido do card da biblioteca ("10 reglas…" → "Biblioteca de libros").
 * 03/12/2026 (pedido do Martín): sem o bono "Llamadas mensuales de corrección" e "prueba de fondeo"
 * no lugar de "cuenta de fondeo" (falar em "cuenta" traz problemas).
 * 04/12/2026: mockups novos em /public/images/formacion (fundo transparente) e sem o "GPS Notion".
 * 10/12/2026 (Martín, valores da PPT): formação 4.650 + App 420 + Sala 720 + Agente 300 + Biblioteca 190 = 6.280 USD;
 * sem Canal VIP e Masterclass 10 reglas; prueba fondeada sem valor (só primeiros 30, não soma); "6 Coaching en grupo".
 */
const WP = "https://traderdelite.net/wp-content/uploads"

export const DESTINO_PAGAMENTO = "https://traderdelite.net/seleccionar-pais/"
export const TERMOS = "https://traderdelite.net/terminos-condiciones-y-politica-de-reembolso/"
export const NOTA_EL_PAIS =
  "https://www.elpais.com.uy/negocios/empresas/de-profesor-a-trader-la-historia-del-uruguayo-que-creo-una-academia-con-mas-de-1500-alumnos"
export const VIDEO_DEPOIMENTOS = "hF4D8JCsDRU"

export const IMG = {
  hero: "/images/formacion/todos-los-mockups.webp",
  pagamentos: `${WP}/2026/09/CLASE-2-1.png`,
  martin: `${WP}/2024/12/easycapv2-1024x964.webp`,
  nota: `${WP}/2026/05/WhatsApp-Image-2026-05-14-at-09.32.22-857x1024.jpeg`,
}

// escala: só para arte antiga que já vem com margem própria dentro do quadrado (ex.: Sistema), para ficar do mesmo tamanho das novas.
// destaque: selo verde (não riscado), para o que não tem valor somado no total.
export type Item = { img: string; titulo: string; texto: string; valor?: string; destaque?: string; escala?: number }

export const INCLUYE: Item[] = [
  { img: `${WP}/2025/07/1-min.png`, escala: 1.5, titulo: "Sistema Expert Trader", texto: "Aprende el sistema completo de análisis, ejecución y gestión que uso día a día en el mercado. Una metodología validada con más del 70% de efectividad y pensada para operar con seguridad y consistencia.", valor: "Valorado en $1.500 USD" },
  { img: "/images/formacion/cuenta-inmortal.webp", titulo: "Gestión: Cuenta Inmortal", texto: "Accede a la calculadora que protege tu capital con reglas claras para evitar pérdidas innecesarias y maximizar tus ganancias, basando los cálculos en tu capital y situación actual.", valor: "Valorado en $200 USD" },
  { img: "/images/formacion/psicologia-rentabilidad.webp", titulo: "Psicología para la rentabilidad", texto: "Aprendé a controlar tus emociones al operar y tomá decisiones más racionales con herramientas prácticas de psicotrading.", valor: "Valorado en $350 USD" },
  { img: "/images/formacion/plan-de-trading.webp", titulo: "Tu plan de trading", texto: "Crearemos tu propio plan de trading desde cero, con reglas adaptadas a tu perfil, tu tiempo disponible y tus objetivos.", valor: "Valorado en $100 USD" },
  { img: "/images/formacion/fondeo-pro.webp", titulo: "Fondeo PRO", texto: "Te preparo paso a paso para que puedas pasar pruebas de fondeo reales y operar cuentas grandes, aunque hoy no tengas capital propio.", valor: "Valorado en $200 USD" },
  { img: "/images/formacion/focus-trade.webp", titulo: "Estrategia Focus Trade", texto: "Accede a una estrategia ideal para quienes recién comienzan: simple, muy fácil de ejecutar y con un porcentaje de acierto superior al 70%.", valor: "Valorado en $500 USD" },
  { img: "/images/formacion/modulo-introduccion.webp", titulo: "Módulo de introducción", texto: "Accede a un paso a paso desde el absoluto cero para que nunca te sientas perdido y empieces con la misma ventaja que un Experto." },
  { img: "/images/formacion/clases-nivelacion.webp", titulo: "Clases de nivelación", texto: "Accede a clases de nivelación para personas que parten desde 0 las primeras semanas, de esa forma nunca te sentirás solo y te llevaré de la mano con clases en vivo.", valor: "Valorado en $300 USD" },
  { img: "/images/formacion/6-clases-en-vivo.webp", titulo: "6 Coaching en grupo", texto: "Sesiones en vivo donde vas a poder corregir errores, resolver dudas específicas y avanzar con claridad.", valor: "Valorado en $1.200 USD" },
]

export const REGALOS: Item[] = [
  { img: "/images/formacion/app-mejora-continua.webp", titulo: "App de mejora continua", texto: "Accede a tu guía personal para saber qué hiciste bien y qué hiciste mal cada día, eliminando la confusión y acelerando tus ganancias.", valor: "Valorado en $420 USD" },
  { img: "/images/formacion/sala-profit-lives.webp", titulo: "Sala Profit Lives", texto: "6 meses incluidos en la sala en vivo donde muestro cómo opero de forma en vivo, para que puedas entender cómo razona un trader profesional.", valor: "Valorado en $720 USD" },
  { img: "/images/formacion/agente-expert-trader.webp", titulo: "Agente Expert Trader", texto: "Obtené un agente de Inteligencia Artificial que será tu compañero para operar, teniendo todas las estrategias y conocimientos para que cuando le consultes te brinde más confianza y precisión frente a los gráficos.", valor: "Valorado en $300 USD" },
  { img: "/images/formacion/biblioteca-libros.webp", titulo: "Biblioteca de libros", texto: "Accede a la biblioteca de libros que me cambiaron la vida, tanto de trading, desarrollo personal como mentalidad.", valor: "Valorado en $190 USD" },
  { img: "/images/formacion/soporte-platinum.webp", titulo: "Soporte Platinum", texto: "Tendrás acceso a un número de soporte exclusivo donde te acompañaré yo y mi equipo en todo el proceso.", valor: "Valor: incalculable" },
  { img: "/images/formacion/reto-consistencia.webp", titulo: "Reto: Consistencia Real", texto: "Forma parte de un reto diseñado para ayudarte a desarrollar la habilidad más importante en el trading: la consistencia.", valor: "Valor: incalculable" },
  { img: "/images/formacion/prueba-fondeo-25000.webp", titulo: "Prueba fondeada de 25.000 USD", texto: "**Las primeras 30** personas acceden a una prueba de fondeo por 25.000 USD.", destaque: "Solo primeros 30 · no se suma al total" },
]

// As primeiras N_FORMACION linhas são "La formación"; o resto, "Bonos de regalo".
export const N_FORMACION = 10
export const RECIBES = [
  "Sistema Expert Trader", "Gestión: Cuenta Inmortal", "Psicología para la rentabilidad", "Tu plan de Trading", "Fondeo PRO",
  "Estrategia Focus Trade", "Módulo de Introducción", "Clases de nivelación", "6 Coaching en grupo", "Sesiones de preguntas y respuestas",
  "Biblioteca de Libros", "APP de Mejora Continua", "6 meses de sala en vivo", "Agente Expert Trader",
  "Soporte Platinum", "Reto Consistencia Real",
  "Acceso a prueba fondeada 25.000 USD (Solo primeros 30)",
]

// Preguntas frecuentes (10/12/2026, pedido do Martín: matar objeções).
export const FAQ: { p: string; r: string }[] = [
  { p: "¿Puedo empezar si nunca operé?", r: "Sí. La formación arranca desde cero con el **Módulo de introducción** y las **clases de nivelación** de las primeras semanas, para que nunca te sientas perdido." },
  { p: "¿Necesito mucho capital para empezar?", r: "No. Podés empezar con poco capital y, con **Fondeo PRO**, te preparo para pasar pruebas de fondeo y operar con el capital de la empresa, aunque hoy no tengas capital propio." },
  { p: "¿Lo puedo hacer desde el celular?", r: "Sí. Las clases, la sala en vivo y la App de mejora continua funcionan **desde el celular**, así que podés avanzar desde donde estés." },
  { p: "¿Qué pasa si me pierdo una clase en vivo?", r: "Todas las clases en vivo **quedan grabadas**: podés volver a verlas cuando quieras o ver la que te perdiste." },
  { p: "¿Tiene garantía?", r: "Sí, tenés **7 días de garantía**. Si la formación no es para vos, pedís el reembolso según nuestra Política de Reembolso." },
  { p: "¿Puedo pagar en cuotas o reservar mi lugar?", r: "Sí. Podés pagar en **hasta 12 cuotas** o **reservar tu lugar con 100 USD** y completar el resto después." },
]

export const SOBRE_MARTIN = [
  "**Martín Morales** es trader profesional y creador de **TraderDelite**, una academia creada para ayudar a **personas comunes a generar una segunda fuente de ingresos con el trading**, incluso si nunca invirtieron antes y sin necesidad de grandes conocimientos previos.",
  "Con más de **8 años de experiencia** en los mercados financieros, Martín se especializa en enseñar el trading de forma **simple, clara y aplicable a la vida real**, pensada para personas con trabajo, familia y poco tiempo.",
  "A través de sus entrenamientos, **capacitó gratuitamente a más de 30.000 personas** que buscaban aprender a generar ingresos extra, y acompañó de forma paga a **más de 2.000 alumnos** que decidieron profundizar y aplicar este camino con mayor compromiso.",
  "Su enfoque no se basa en promesas mágicas ni en hacerse rico de la noche a la mañana. Martín enseña un **paso a paso claro y estructurado** para que cualquier persona pueda entender **cómo funciona el trading y cómo empezar desde cero**, sin dejar su trabajo ni cambiar su rutina de un día para el otro.",
  "Con una comunidad activa y un enfoque **honesto, práctico y sin humo**, Martín ha ayudado a personas reales a generar **ingresos extra de entre 500 y 2.000 dólares mensuales**, como complemento a su sueldo o pensando en una jubilación más tranquila.",
]

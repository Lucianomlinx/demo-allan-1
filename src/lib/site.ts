import { MAIN_NAV, SITE_CONFIG } from "@/config/site";
import { STOCK_IMAGES } from "@/lib/media";
import type { PropertyCategory, PropertyRegion } from "@/types/property";

export {
  BASE_MESSAGE,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  buildContactMessage,
  buildPropertyMessage,
  buildVisitMessage,
  whatsappUrl,
  whatsappUrlAbout,
  whatsappUrlForProperty,
  whatsappUrlForVisit,
  type ContactData,
  type VisitScheduleData,
} from "@/lib/whatsapp";

export const MLINX_URL = SITE_CONFIG.credits.developerUrl;
export const NAV_ITEMS = MAIN_NAV;

export const SERVICE_PILLARS = [
  {
    id: "morar",
    title: "Imóveis para Morar",
    subtitle: "Lançamentos e prontos em Recife",
    to: "/imoveis?finalidade=morar",
    icon: "building" as const,
  },
  {
    id: "litoral",
    title: "Litoral Sul e Investimento",
    subtitle: "Praias de Pernambuco e compactos",
    to: "/imoveis?regiao=litoral-sul-pe",
    icon: "trending" as const,
  },
  {
    id: "comercial",
    title: "Salas Comerciais",
    subtitle: "Consultórios e escritórios em Recife",
    to: "/imoveis?finalidade=comercial",
    icon: "briefcase" as const,
  },
] as const;

export const CATEGORY_CARDS: {
  id: PropertyCategory;
  title: string;
  description: string;
  iconName: "building" | "key" | "pin" | "trending" | "award" | "shield";
}[] = [
  {
    id: "lancamento",
    title: "Lançamentos",
    description: "Projetos na planta ou em início de obra, acompanhados com clareza.",
    iconName: "building",
  },
  {
    id: "beira-mar",
    title: "Beira-mar",
    description: "Opções próximas à orla, escolhidas por localização e ventilação.",
    iconName: "pin",
  },
  {
    id: "litoral-sul",
    title: "Litoral sul",
    description: "Segunda residência e lazer nas praias do litoral sul de Pernambuco.",
    iconName: "pin",
  },
  {
    id: "alto-padrao",
    title: "Alto padrão",
    description: "Plantas amplas e atendimento reservado para quem busca mais conforto.",
    iconName: "award",
  },
  {
    id: "pronto",
    title: "Pronto para morar",
    description: "Unidades para visitar e planejar a mudança no seu tempo.",
    iconName: "key",
  },
  {
    id: "comercial",
    title: "Salas comerciais",
    description: "Empreendimentos comerciais avaliados por localização, tipologia e condição.",
    iconName: "trending",
  },
];

export const REGION_CARDS: {
  id: PropertyRegion;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
}[] = [
  {
    id: "recife-zona-sul",
    title: "Recife · Zona Sul e Orla",
    subtitle: "Orla, serviços e mobilidade",
    description:
      "Atuação próxima à faixa litorânea e aos principais eixos residenciais e de serviços da Zona Sul.",
    image: STOCK_IMAGES.recifeOrla,
    imageAlt: "Vista panorâmica dos prédios da orla do Recife com o mar ao fundo.",
  },
  {
    id: "recife-zona-norte",
    title: "Recife · Área Central e Zona Norte",
    subtitle: "Tradição e conveniência",
    description:
      "Opções voltadas para quem prioriza rotina prática, escolas, parques e facilidade de acesso.",
    image: STOCK_IMAGES.recifeRio,
    imageAlt: "Arquitetura às margens da água no Recife sob céu parcialmente nublado.",
  },
  {
    id: "litoral-sul-pe",
    title: "Litoral Sul de Pernambuco",
    subtitle: "Lazer e segunda residência",
    description:
      "Atendimento para imóveis de lazer, segunda residência ou investimento na costa sul pernambucana.",
    image: STOCK_IMAGES.portoGalinhas,
    imageAlt: "Jangadas na praia de Porto de Galinhas ao entardecer.",
  },
];

export const STEPS = [
  {
    number: "01",
    title: "Conversa inicial sem pressa",
    text: "Você conta pelo WhatsApp o que procura: morar, investir ou sala comercial, região desejada, tipologia e faixa de investimento.",
  },
  {
    number: "02",
    title: "Seleção real e transparente",
    text: "Allan Sales separa opções alinhadas ao seu momento e apresenta plantas, localização e condições confirmadas de cada alternativa.",
  },
  {
    number: "03",
    title: "Visita e decisão no seu tempo",
    text: "As visitas — presenciais ou por vídeo — são combinadas conforme a sua agenda. A escolha é sempre sua, sem pressão.",
  },
];

export const TRUST_PILLARS = [
  {
    icon: "message" as const,
    title: "Atendimento direto com Allan",
    text: "Você conversa diretamente com o corretor, sem filas nem repasses automáticos.",
  },
  {
    icon: "pin" as const,
    title: "Foco em Recife e litoral sul",
    text: "Conhecimento regional para comparar bairros, praias e perfil de cada empreendimento.",
  },
  {
    icon: "shield" as const,
    title: "Atuação independente e clara",
    text: "Foco em empreendimentos Moura Dubeux no Nordeste, com independência para orientar você.",
  },
  {
    icon: "key" as const,
    title: "Sem promessas irreais",
    text: "Valores, prazos e disponibilidade são sempre conferidos caso a caso antes da decisão.",
  },
];

export const FAQS = [
  {
    question: "Os empreendimentos exibidos neste site já estão à venda?",
    answer:
      "Os registros marcados como demonstração servem para apresentar a organização do catálogo. Para receber opções reais disponíveis, plantas e valores atualizados, chame Allan Sales pelo WhatsApp.",
  },
  {
    question: "Este é um site oficial da Moura Dubeux?",
    answer:
      "Não. Allan Sales atua como corretor de imóveis independente, com foco em empreendimentos Moura Dubeux no Nordeste. Este site não é um canal oficial da construtora.",
  },
  {
    question: "Como recebo plantas e valores de um empreendimento?",
    answer:
      "Toque em “Receber plantas e valores” em qualquer opção ou envie uma mensagem pelo WhatsApp. As tabelas e a disponibilidade são conferidas antes do envio.",
  },
  {
    question: "Você atende apenas em Recife ou também no litoral sul?",
    answer:
      "A atuação contempla Recife/PE e o litoral sul de Pernambuco. Antes de combinar uma visita presencial em outra cidade ou praia, confirme pelo WhatsApp para alinhar a agenda.",
  },
  {
    question: "As visitas podem ser feitas por vídeo?",
    answer:
      "Sim. Caso você esteja fora de Recife ou prefira uma primeira apresentação à distância, é possível combinar uma conversa por vídeo pelo WhatsApp.",
  },
];

export const INTEREST_OPTIONS = [
  "Comprar para morar",
  "Investir em imóvel",
  "Sala comercial",
  "Segunda residência no litoral sul",
  "Receber plantas e valores",
  "Ainda não sei, quero orientação",
];

export const TIMING_OPTIONS = [
  "O quanto antes",
  "Nos próximos 3 meses",
  "Até 6 meses",
  "Sem pressa, estou pesquisando",
];

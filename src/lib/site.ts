import { MAIN_NAV, SITE_CONFIG } from "@/config/site";
import { REGION_IMAGES } from "@/lib/media";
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

export const CATEGORY_CARDS: {
  id: PropertyCategory;
  title: string;
  description: string;
}[] = [
  {
    id: "lancamento",
    title: "Lançamentos",
    description: "Projetos novos na planta ou em início de obra, acompanhados com clareza.",
  },
  {
    id: "beira-mar",
    title: "Beira-mar",
    description: "Opções próximas à orla, pensadas para luz natural e ventilação.",
  },
  {
    id: "litoral-sul",
    title: "Litoral sul",
    description: "Segunda residência e lazer nas praias do litoral sul de Pernambuco.",
  },
  {
    id: "alto-padrao",
    title: "Alto padrão",
    description: "Plantas amplas e atendimento reservado para quem busca mais conforto.",
  },
  {
    id: "pronto",
    title: "Pronto para morar",
    description: "Unidades para visitar e planejar a mudança no seu tempo.",
  },
  {
    id: "compacto",
    title: "Compactos e renda",
    description: "Imóveis funcionais para o dia a dia ou para diversificar o patrimônio.",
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
    image: REGION_IMAGES.recifeOrla,
    imageAlt: "Vista panorâmica dos prédios da orla do Recife com o mar ao fundo.",
  },
  {
    id: "recife-zona-norte",
    title: "Recife · Área Central e Zona Norte",
    subtitle: "Tradição, ruas arborizadas e conveniência",
    description:
      "Opções voltadas para quem prioriza rotina tranquila, escolas, parques e facilidade de acesso.",
    image: REGION_IMAGES.recifeRio,
    imageAlt: "Arquitetura às margens da água no Recife sob céu parcialmente nublado.",
  },
  {
    id: "litoral-sul-pe",
    title: "Litoral Sul de Pernambuco",
    subtitle: "Descanso, família e temporada",
    description:
      "Consultoria para imóveis de lazer, segunda residência ou investimento na costa sul pernambucana.",
    image: REGION_IMAGES.portoGalinhas,
    imageAlt: "Jangadas na praia de Porto de Galinhas ao entardecer.",
  },
];

export const STEPS = [
  {
    number: "01",
    title: "Conversa inicial sem pressa",
    text: "Você conta pelo WhatsApp o que procura: morar, investir ou ter um imóvel na praia, região desejada, tamanho e faixa de investimento.",
  },
  {
    number: "02",
    title: "Seleção real e transparente",
    text: "Allan Sales separa opções alinhadas ao seu momento e explica pontos fortes, pontos de atenção e condições de cada alternativa.",
  },
  {
    number: "03",
    title: "Visita e decisão no seu tempo",
    text: "As visitas — presenciais ou por vídeo — são combinadas conforme a sua agenda. A escolha é sempre sua, sem pressão.",
  },
];

export const TRUST_PILLARS = [
  {
    title: "Atendimento direto com Allan Sales",
    text: "Você conversa diretamente com o corretor, sem filas nem repasses automáticos.",
  },
  {
    title: "Foco em Recife e litoral sul",
    text: "Conhecimento regional para comparar bairros, praias e perfil de cada empreendimento.",
  },
  {
    title: "Atuação independente e clara",
    text: "Especialista Moura Dubeux NE com independência para orientar o que realmente faz sentido para você.",
  },
  {
    title: "Sem promessas irreais",
    text: "Os valores, prazos e disponibilidade são sempre conferidos caso a caso antes de qualquer decisão.",
  },
];

export const FAQS = [
  {
    question: "Os imóveis exibidos neste site já estão à venda?",
    answer:
      "Os registros marcados como Demonstração servem para apresentar a organização do catálogo. Para receber opções reais disponíveis, tabelas e plantas atualizadas, chame Allan Sales pelo WhatsApp.",
  },
  {
    question: "Este é um site oficial da Moura Dubeux?",
    answer:
      "Não. Allan Sales atua como corretor de imóveis independente, especialista em empreendimentos Moura Dubeux no Nordeste. Este site não é um canal oficial da construtora.",
  },
  {
    question: "Preciso já ter o valor da entrada para começar a conversar?",
    answer:
      "Não. A primeira conversa serve para entender o seu momento. Faixa de valor, entrada e formas de pagamento são organizados juntos, com calma.",
  },
  {
    question: "Você atende apenas em Recife ou também no litoral sul?",
    answer:
      "A atuação contempla Recife e o litoral sul de Pernambuco. Antes de combinarmos uma visita presencial em outra cidade ou praia, confirme pelo WhatsApp para alinharmos a agenda.",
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
  "Segunda residência no litoral sul",
  "Conhecer lançamentos",
  "Ainda não sei, quero orientação",
];

export const TIMING_OPTIONS = [
  "O quanto antes",
  "Nos próximos 3 meses",
  "Até 6 meses",
  "Sem pressa, estou pesquisando",
];

/**
 * Fonte central de dados de marca, contato e pendências de Allan Sales.
 * Itens marcados com `confirmed: false` não devem ser exibidos ao público
 * como informações oficiais ou verificadas antes da aprovação do corretor.
 */

export const SITE_CONFIG = {
  brand: {
    name: "Allan Sales",
    shortName: "Allan",
    initials: "AS",
    role: "Corretor de imóveis",
    specialty: "Especialista Moura Dubeux NE",
    regionShort: "Recife e litoral sul/PE",
    regionFull: "Recife e litoral sul de Pernambuco",
    independenceNotice:
      "Atuação independente de corretagem. Este site não é um canal oficial nem representa vínculo institucional da Moura Dubeux.",
    identityStatus: {
      confirmed: false,
      note: "Direção marfim, vinho e dourado conforme DESIGN_SYSTEM.md. Cores observadas no perfil são aproximadas; a tipografia Fraunces/Inter é uma sugestão, não identidade oficial.",
    },
  },
  contact: {
    whatsappNumber: "558197390270",
    whatsappDisplay: "+55 81 9739-0270",
    whatsappBaseMessage: "Olá Allan, vi seu site e quero saber mais sobre os imóveis",
    instagramHandle: "@allansales.ne",
    instagramUrl: "https://www.instagram.com/allansales.ne/",
    email: null as string | null,
  },
  credentials: {
    creci: {
      // Valor presente na configuração inicial; manter como pendência até confirmação.
      value: "12345-F",
      confirmed: false,
      publicFallback: "Registro profissional em confirmação antes da publicação",
    },
    bioSalesClaim: {
      text: "+R$ 40 milhões em vendas em 2025",
      confirmed: false,
      note: "Informação informada na apresentação pública do perfil do corretor. Confirmar com Allan Sales antes de publicar definitivamente.",
    },
    officialPhoto: {
      confirmed: true,
      source: "WhatsApp comercial público (558197390270), salvo localmente em src/assets/img/allan-perfil.webp",
      needsHighResCheck: true,
      note: "Retrato obtido do perfil público oficial do WhatsApp comercial (483x483) porque o Instagram exige conta para leitura. Confirmar com Allan se deseja manter esta foto ou enviar uma versão em maior resolução.",
    },
  },
  seo: {
    defaultTitle: "Allan Sales | Corretor de Imóveis em Recife e Litoral Sul/PE",
    defaultDescription:
      "Allan Sales, corretor de imóveis especialista Moura Dubeux NE em Recife e no litoral sul de Pernambuco. Explore o catálogo e fale direto pelo WhatsApp.",
    domain: null as string | null,
  },
  credits: {
    developerName: "MLINX",
    // Endereço oficial ainda não confirmado; substituir pelo site ou perfil real antes de publicar.
    developerUrl: "https://www.google.com/search?q=MLINX",
    developerUrlConfirmed: false,
    photosSummary: "Fotos ilustrativas: Victor Cayke, Gabriel Galvao, Kamila Nureddinova, Max Vakhtbovych, Quang Nguyen Vinh e Tara Winstead / Pexels. Retrato provisório: perfil comercial público de Allan Sales.",
  },
  privacy: {
    updatedAt: "Atualizado para a versão de demonstração atual",
  },
} as const;

export const MAIN_NAV = [
  { label: "Empreendimentos", to: "/imoveis" },
  { label: "Regiões", to: "/#regioes" },
  { label: "Sobre", to: "/#sobre" },
  { label: "Dúvidas", to: "/#perguntas" },
  { label: "Contato", to: "/#contato" },
] as const;

export const PENDING_ITEMS = [
  {
    id: "foto-oficial",
    title: "Confirmar foto de perfil (ou enviar alta resolução)",
    status: "Em uso · confirmar",
    detail:
      "O site já exibe a foto real do perfil comercial de Allan Sales no WhatsApp (483x483, salva localmente), pois o Instagram bloqueia leitura pública sem conta. Confirmar se mantém esta imagem ou substituir por um arquivo em maior resolução.",
  },
  {
    id: "creci",
    title: "Confirmação do registro CRECI",
    status: "Pendente",
    detail:
      "O código 12345-F consta como referência inicial, mas não está sendo exibido como credencial real. Confirmar o número oficial ativo no CRECI-PE antes de publicar.",
  },
  {
    id: "numero-vendas",
    title: "Número de vendas do perfil",
    status: "Pendente",
    detail:
      "Confirmar se Allan Sales deseja manter a frase '+R$ 40 milhões em vendas em 2025' e se possui comprovação para publicação.",
  },
  {
    id: "empreendimentos",
    title: "Empreendimentos reais de destaque",
    status: "Pendente",
    detail:
      "Todos os imóveis exibidos atualmente são modelos de demonstração. Enviar nomes, bairros, valores autorizados, plantas, fotos e vídeos reais para substituição.",
  },
  {
    id: "regioes",
    title: "Bairros e cidades atendidos",
    status: "Pendente",
    detail:
      "Confirmar a lista exata de bairros do Recife e praias ou municípios do litoral sul de Pernambuco atendidos presencialmente.",
  },
  {
    id: "identidade",
    title: "Identidade visual oficial e logotipo",
    status: "Pendente",
    detail:
      "A direção marfim, vinho e dourado segue DESIGN_SYSTEM.md. Enviar confirmação da paleta, versões oficiais da marca e autorização das fotos de empreendimentos para substituir os modelos demonstrativos.",
  },
  {
    id: "mlinx",
    title: "Endereço oficial da MLINX",
    status: "Pendente",
    detail:
      "O crédito no rodapé está clicável e aponta provisoriamente para uma busca pública. Informar o endereço oficial para atualizar developerUrl em src/config/site.ts.",
  },
  {
    id: "servidor",
    title: "Servidor, domínio e rotas de apoio",
    status: "Arquitetura estática",
    detail:
      "Este ambiente compila em arquivo único estático. Para salvar imóveis em banco de dados, proteger acesso no servidor, enviar arquivos, receber formulários e gerar imagem social dinâmica, será necessário publicar com servidor e domínio próprio.",
  },
] as const;

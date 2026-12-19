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
    specialty: "Empreendimentos Moura Dubeux no Nordeste",
    regionShort: "Recife/PE e litoral sul",
    regionFull: "Recife/PE e litoral sul de Pernambuco",
    independenceNotice:
      "Atuação independente de corretagem. Este site não é um canal oficial nem representa vínculo institucional da Moura Dubeux.",
    identityStatus: {
      confirmed: false,
      note: "Paleta executiva em obsidiana (#111214), superfícies claras (#F4F4F5 / #FFFFFF) e dourado escovado (#C89E52), com tipografia Plus Jakarta Sans e Inter e assinatura tipográfica provisória, centralizados em src/index.css.",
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
      source: "WhatsApp comercial público (558197390270), salvo localmente em src/assets/img/allan-perfil.webp e recortado em src/assets/img/allan-recorte.webp",
      needsHighResCheck: true,
      note: "Foto de perfil atual (483x483) usada na abertura e na seção Sobre. Para o melhor resultado na abertura em telas grandes, solicitar retrato profissional de meio corpo em alta resolução.",
    },
  },
  seo: {
    defaultTitle: "Allan Sales | Corretor de Imóveis em Recife/PE",
    defaultDescription:
      "Allan Sales, corretor de imóveis em Recife/PE e litoral sul de Pernambuco. Conheça empreendimentos selecionados, consulte plantas e valores e fale direto pelo WhatsApp.",
    domain: null as string | null,
  },
  credits: {
    developerName: "MLINX",
    // Endereço oficial ainda não confirmado; substituir pelo site ou perfil real antes de publicar.
    developerUrl: "https://www.google.com/search?q=MLINX",
    developerUrlConfirmed: false,
    photosSummary:
      "Fotos regionais de Pernambuco: Victor Cayke e Gabriel Galvao / Pexels · Imagens de ambientes meramente ilustrativas",
  },
  privacy: {
    updatedAt: "Atualizado para a versão de demonstração atual",
  },
} as const;

export const MAIN_NAV = [
  { label: "Início", to: "/" },
  { label: "Atuação", to: "/#atuacao" },
  { label: "Imóveis", to: "/imoveis" },
  { label: "Sobre", to: "/#sobre" },
  { label: "Contato", to: "/#contato" },
] as const;

export const PENDING_ITEMS = [
  {
    id: "foto-oficial",
    title: "Confirmar foto oficial (ou enviar meio corpo)",
    status: "Em uso · confirmar",
    detail:
      "A foto de perfil comercial atual (483x483) foi recortada e aplicada na abertura e na seção Sobre. Para acabamento ainda mais nítido na abertura, solicitar um retrato profissional de meio corpo em alta resolução.",
  },
  {
    id: "creci",
    title: "Confirmação do registro CRECI",
    status: "Pendente",
    detail:
      "O código 12345-F consta como referência inicial e não está sendo exibido como credencial real. Confirmar o número oficial ativo no CRECI-PE antes de publicar.",
  },
  {
    id: "numero-vendas",
    title: "Número de vendas e títulos do perfil",
    status: "Pendente",
    detail:
      "Confirmar se Allan Sales mantém a frase '+R$ 40 milhões em vendas em 2025' e eventuais títulos de vendas para a faixa de autoridade.",
  },
  {
    id: "empreendimentos",
    title: "Empreendimentos reais e imagens oficiais",
    status: "Pendente",
    detail:
      "Os 6 empreendimentos exibidos são modelos de demonstração com fotos, valores (venda, condomínio, IPTU) e fichas técnicas ilustrativos. Substituir pelo empreendimento principal e pelos imóveis reais autorizados diretamente em /admin.",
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
    title: "Aprovação da paleta e marca própria",
    status: "Pendente",
    detail:
      "A paleta atual em obsidiana, branco arquitetônico e dourado escovado segue a referência visual escolhida, com assinatura tipográfica provisória. Ajustes podem ser feitos em src/index.css.",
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
      "Este ambiente compila em arquivo único estático. Para salvar imóveis e avaliações em banco de dados, proteger acesso no servidor, enviar arquivos e gerar imagem social dinâmica, será necessário publicar com servidor e domínio próprio.",
  },
] as const;

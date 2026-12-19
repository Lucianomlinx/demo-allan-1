export type PropertyPurpose = "morar" | "investir" | "segunda-residencia" | "comercial";

export type PropertyType = "apartamento" | "cobertura" | "casa-de-praia" | "compacto" | "comercial";

export type PropertyCategory =
  | "lancamento"
  | "alto-padrao"
  | "beira-mar"
  | "litoral-sul"
  | "pronto"
  | "compacto"
  | "comercial";

export type PropertyRegion = "recife-zona-sul" | "recife-zona-norte" | "litoral-sul-pe";

export type PropertyStatus = "publicado" | "rascunho";

export type PriceDisplayMode = "ilustrativo" | "consulta" | "confirmado";

export type PropertyAvailability = "disponivel" | "sob-consulta" | "reservado" | "vendido";

export type PropertySort =
  | "destaques"
  | "menor-valor"
  | "maior-valor"
  | "maior-area"
  | "recentes";

export type PropertyMedia = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  isUploaded?: boolean;
};

export type PropertySpec = {
  id: string;
  label: string;
  value: string;
};

export type Property = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  isDemo: boolean;
  status: PropertyStatus;
  featured: boolean;
  purpose: PropertyPurpose;
  type: PropertyType;
  category: PropertyCategory;
  region: PropertyRegion;
  neighborhoodLabel: string;
  cityLabel: string;
  addressLabel: string;
  priceMode: PriceDisplayMode;
  referencePrice: number | null;
  areaSqm: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  stageLabel: string;
  shortDescription: string;
  description: string[];
  differentials: string[];
  media: PropertyMedia[];
  videoUrl?: string;
  map: {
    lat: number;
    lng: number;
    zoom: number;
    label: string;
  };
  updatedAt: string;
  /** Informações técnicas e comerciais opcionais, gerenciadas em /admin. */
  code?: string;
  builder?: string;
  deliveryDate?: string;
  availability?: PropertyAvailability;
  condoFee?: number | null;
  iptuFee?: number | null;
  totalAreaSqm?: number | null;
  floor?: string;
  sunPosition?: string;
  specs?: PropertySpec[];
  /** Anotação interna exibida somente no painel /admin (nunca no site público). */
  internalNotes?: string;
};

export type PropertyFilters = {
  busca: string;
  regiao: PropertyRegion | "";
  tipo: PropertyType | "";
  finalidade: PropertyPurpose | "";
  categoria: PropertyCategory | "";
  faixa: string;
  quartos: string;
  ordem: PropertySort;
};

export const EMPTY_FILTERS: PropertyFilters = {
  busca: "",
  regiao: "",
  tipo: "",
  finalidade: "",
  categoria: "",
  faixa: "",
  quartos: "",
  ordem: "destaques",
};

export const REGION_LABELS: Record<PropertyRegion, string> = {
  "recife-zona-sul": "Recife · Zona Sul e Orla",
  "recife-zona-norte": "Recife · Área Central e Zona Norte",
  "litoral-sul-pe": "Litoral Sul de Pernambuco",
};

export const TYPE_LABELS: Record<PropertyType, string> = {
  apartamento: "Apartamento",
  cobertura: "Cobertura",
  "casa-de-praia": "Casa de praia",
  compacto: "Compacto",
  comercial: "Sala comercial",
};

export const PURPOSE_LABELS: Record<PropertyPurpose, string> = {
  morar: "Morar",
  investir: "Investir",
  "segunda-residencia": "Lazer",
  comercial: "Sala comercial",
};

export const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  lancamento: "Lançamento",
  "alto-padrao": "Alto padrão",
  "beira-mar": "Beira-mar",
  "litoral-sul": "Litoral sul",
  pronto: "Pronto para morar",
  compacto: "Compacto",
  comercial: "Comercial",
};

export const AVAILABILITY_LABELS: Record<PropertyAvailability, string> = {
  disponivel: "Disponível",
  "sob-consulta": "Sob consulta",
  reservado: "Reservado",
  vendido: "Vendido",
};

export const PRICE_RANGE_OPTIONS = [
  { value: "ate-600", label: "Até R$ 600 mil", min: 0, max: 600_000 },
  { value: "600-1200", label: "R$ 600 mil a R$ 1,2 mi", min: 600_000, max: 1_200_000 },
  { value: "1200-2000", label: "R$ 1,2 mi a R$ 2 mi", min: 1_200_000, max: 2_000_000 },
  { value: "acima-2000", label: "Acima de R$ 2 mi", min: 2_000_000, max: Number.POSITIVE_INFINITY },
  { value: "consulta", label: "Valores sob consulta", min: null, max: null },
] as const;

export const BEDROOM_OPTIONS = [
  { value: "1", label: "1 ou mais quartos" },
  { value: "2", label: "2 ou mais quartos" },
  { value: "3", label: "3 ou mais quartos" },
  { value: "4", label: "4 ou mais quartos" },
] as const;

export const SORT_OPTIONS: { value: PropertySort; label: string }[] = [
  { value: "destaques", label: "Destaques primeiro" },
  { value: "menor-valor", label: "Menor valor de referência" },
  { value: "maior-valor", label: "Maior valor de referência" },
  { value: "maior-area", label: "Maior área" },
  { value: "recentes", label: "Atualizados recentemente" },
];

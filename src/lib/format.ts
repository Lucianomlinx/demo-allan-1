import {
  CATEGORY_LABELS,
  PRICE_RANGE_OPTIONS,
  REGION_LABELS,
  TYPE_LABELS,
  type Property,
  type PropertyFilters,
} from "@/types/property";

const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export function formatCurrencyBRL(value: number): string {
  return brlFormatter.format(value);
}

/**
 * Formata o valor do imóvel deixando sempre explícito quando se trata
 * de referência ilustrativa ou consulta direta.
 */
export function formatPropertyPrice(property: Property): {
  label: string;
  caption: string;
} {
  if (property.priceMode === "consulta" || property.referencePrice === null) {
    return {
      label: "Sob consulta",
      caption: property.isDemo ? "Ficha demonstrativa · valor não divulgado" : "Valor informado no atendimento",
    };
  }

  const formatted = formatCurrencyBRL(property.referencePrice);

  if (property.isDemo || property.priceMode === "ilustrativo") {
    return {
      label: formatted,
      caption: "Valor ilustrativo de demonstração",
    };
  }

  return {
    label: formatted,
    caption: "Valor de referência · sujeito à confirmação",
  };
}

export function formatArea(sqm: number): string {
  return `${sqm} m²`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function countActiveFilters(filters: PropertyFilters): number {
  let count = 0;
  if (filters.busca.trim()) count += 1;
  if (filters.regiao) count += 1;
  if (filters.tipo) count += 1;
  if (filters.finalidade) count += 1;
  if (filters.categoria) count += 1;
  if (filters.faixa) count += 1;
  if (filters.quartos) count += 1;
  return count;
}

export function filterAndSortProperties(
  properties: Property[],
  filters: PropertyFilters,
): Property[] {
  const query = normalizeSearch(filters.busca);
  const minBedrooms = filters.quartos ? Number(filters.quartos) : 0;
  const range = PRICE_RANGE_OPTIONS.find((item) => item.value === filters.faixa);

  const filtered = properties.filter((property) => {
    if (property.status !== "publicado") return false;

    if (filters.regiao && property.region !== filters.regiao) return false;
    if (filters.tipo && property.type !== filters.tipo) return false;
    if (filters.finalidade && property.purpose !== filters.finalidade) return false;
    if (filters.categoria && property.category !== filters.categoria) return false;
    if (minBedrooms > 0 && property.bedrooms < minBedrooms) return false;

    if (range) {
      if (range.value === "consulta") {
        if (property.priceMode !== "consulta" && property.referencePrice !== null) return false;
      } else {
        if (property.priceMode === "consulta" || property.referencePrice === null) return false;
        if (property.referencePrice < range.min || property.referencePrice > range.max) {
          return false;
        }
      }
    }

    if (query) {
      const haystack = normalizeSearch(
        [
          property.title,
          property.subtitle,
          property.neighborhoodLabel,
          property.cityLabel,
          property.stageLabel,
          property.shortDescription,
          REGION_LABELS[property.region],
          TYPE_LABELS[property.type],
          CATEGORY_LABELS[property.category],
          ...property.differentials,
        ].join(" "),
      );

      const terms = query.split(/\s+/).filter(Boolean);
      if (!terms.every((term) => haystack.includes(term))) return false;
    }

    return true;
  });

  const sorted = [...filtered];

  switch (filters.ordem) {
    case "menor-valor":
      sorted.sort((a, b) => {
        const av = a.priceMode === "consulta" || a.referencePrice === null ? Number.POSITIVE_INFINITY : a.referencePrice;
        const bv = b.priceMode === "consulta" || b.referencePrice === null ? Number.POSITIVE_INFINITY : b.referencePrice;
        return av - bv;
      });
      break;
    case "maior-valor":
      sorted.sort((a, b) => {
        const av = a.priceMode === "consulta" || a.referencePrice === null ? -1 : a.referencePrice;
        const bv = b.priceMode === "consulta" || b.referencePrice === null ? -1 : b.referencePrice;
        return bv - av;
      });
      break;
    case "maior-area":
      sorted.sort((a, b) => b.areaSqm - a.areaSqm);
      break;
    case "recentes":
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      break;
    case "destaques":
    default:
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
      break;
  }

  return sorted;
}

export function getSimilarProperties(
  current: Property,
  all: Property[],
  limit = 3,
): Property[] {
  return all
    .filter((item) => item.id !== current.id && item.status === "publicado")
    .map((item) => {
      let score = 0;
      if (item.region === current.region) score += 3;
      if (item.category === current.category) score += 2;
      if (item.type === current.type) score += 2;
      if (item.purpose === current.purpose) score += 1;
      if (Math.abs(item.bedrooms - current.bedrooms) <= 1) score += 1;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

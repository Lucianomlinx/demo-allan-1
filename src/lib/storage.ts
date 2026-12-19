import { DEMO_PROPERTIES } from "@/data/properties";
import { STOCK_LIBRARY } from "@/lib/media";
import type { Property } from "@/types/property";
import type { Review } from "@/types/review";

/**
 * Camada de armazenamento local usada no modo de demonstração do painel /admin.
 * Imagens da biblioteca interna são salvas por referência curta ("stock:chave")
 * para evitar duplicar arquivos embutidos no localStorage e deixar mais espaço
 * livre para fotos reais enviadas pelo corretor.
 * Em um ambiente com servidor, estas funções devem chamar as rotas reais de
 * catálogo, avaliações e envio de mídia.
 */
const STORAGE_KEY = "allan-sales:imoveis:v3";
const LEGACY_STORAGE_KEYS = ["allan-sales:imoveis:v2", "allan-sales:imoveis:v1"] as const;
const REVIEWS_STORAGE_KEY = "allan-sales:avaliacoes:v1";
const STOCK_PREFIX = "stock:";

const stockKeyBySrc = new Map<string, string>(STOCK_LIBRARY.map((item) => [item.src, item.key]));
const stockSrcByKey = new Map<string, string>(STOCK_LIBRARY.map((item) => [item.key, item.src]));

function dehydrateProperties(items: Property[]): Property[] {
  return items.map((item) => ({
    ...item,
    media: item.media.map((m) => {
      const key = stockKeyBySrc.get(m.src);
      return key ? { ...m, src: `${STOCK_PREFIX}${key}` } : m;
    }),
  }));
}

function hydrateProperties(items: Property[]): Property[] {
  return items.map((item) => ({
    ...item,
    media: item.media
      .map((m) => {
        if (m.src.startsWith(STOCK_PREFIX)) {
          const resolved = stockSrcByKey.get(m.src.slice(STOCK_PREFIX.length));
          return resolved ? { ...m, src: resolved } : null;
        }
        return m;
      })
      .filter((m): m is Property["media"][number] => m !== null),
  }));
}

export type SaveResult = { ok: true } | { ok: false; error: string };

export type BackupPayload = {
  version: 1;
  exportedAt: string;
  properties: Property[];
  reviews: Review[];
};

function cloneDefaults(): Property[] {
  return DEMO_PROPERTIES.map((item) => ({
    ...item,
    description: [...item.description],
    differentials: [...item.differentials],
    media: item.media.map((m) => ({ ...m })),
    map: { ...item.map },
    specs: item.specs ? item.specs.map((s) => ({ ...s })) : undefined,
  }));
}

export function isStorageKeyManaged(key: string | null): boolean {
  return key === STORAGE_KEY || key === REVIEWS_STORAGE_KEY;
}

export function loadProperties(): { items: Property[]; fromLocalOverride: boolean; warning?: string } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Migra eventual imóvel real cadastrado em versões anteriores, atualizando os modelos padrão.
      const defaultIds = new Set(DEMO_PROPERTIES.map((item) => item.id));
      const migratedCustom: Property[] = [];
      const seenCustomIds = new Set<string>();
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacyRaw = window.localStorage.getItem(legacyKey);
        if (!legacyRaw) continue;
        try {
          const legacyParsed: unknown = JSON.parse(legacyRaw);
          if (Array.isArray(legacyParsed)) {
            const customItems = hydrateProperties(legacyParsed.filter(isPropertyShape)).filter(
              (item) => (!item.isDemo || !defaultIds.has(item.id)) && !seenCustomIds.has(item.id),
            );
            for (const item of customItems) {
              seenCustomIds.add(item.id);
              migratedCustom.push(item);
            }
          }
        } catch {
          // Ignora versão antiga inválida.
        }
        window.localStorage.removeItem(legacyKey);
      }
      if (migratedCustom.length > 0) {
        const merged = [...migratedCustom, ...cloneDefaults()];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dehydrateProperties(merged)));
        return { items: merged, fromLocalOverride: true };
      }
      return { items: cloneDefaults(), fromLocalOverride: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        items: cloneDefaults(),
        fromLocalOverride: false,
        warning:
          "Os imóveis salvos anteriormente estavam incompletos e foram recarregados com os exemplos iniciais.",
      };
    }

    const valid = parsed.filter(isPropertyShape);
    if (valid.length === 0 && parsed.length > 0) {
      return {
        items: cloneDefaults(),
        fromLocalOverride: false,
        warning: "Os imóveis locais não puderam ser lidos. Os exemplos iniciais foram restaurados.",
      };
    }

    return { items: hydrateProperties(valid), fromLocalOverride: true };
  } catch {
    return {
      items: cloneDefaults(),
      fromLocalOverride: false,
      warning:
        "Não foi possível acessar o armazenamento deste navegador. Exibindo os exemplos iniciais.",
    };
  }
}

export function saveProperties(items: Property[]): SaveResult {
  try {
    const serialized = JSON.stringify(dehydrateProperties(items));
    window.localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      return {
        ok: false,
        error:
          "O espaço de armazenamento deste navegador está cheio. Remova alguma imagem enviada antes de salvar novamente.",
      };
    }
    return {
      ok: false,
      error: "Não foi possível salvar os imóveis neste navegador.",
    };
  }
}

export function resetProperties(): Property[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem efeito se o navegador bloquear o armazenamento local.
  }
  return cloneDefaults();
}

/**
 * Carrega as avaliações cadastradas.
 * Começa sempre vazio ([]) para nunca exibir avaliações inventadas no site.
 */
export function loadReviews(): { items: Review[]; warning?: string } {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) {
      return { items: [] };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        items: [],
        warning: "As avaliações salvas anteriormente estavam incompletas e foram ignoradas.",
      };
    }

    return { items: parsed.filter(isReviewShape) };
  } catch {
    return {
      items: [],
      warning: "Não foi possível ler as avaliações salvas neste navegador.",
    };
  }
}

export function saveReviews(items: Review[]): SaveResult {
  try {
    window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      return {
        ok: false,
        error: "O espaço de armazenamento deste navegador está cheio.",
      };
    }
    return {
      ok: false,
      error: "Não foi possível salvar as avaliações neste navegador.",
    };
  }
}

export function resetReviews(): Review[] {
  try {
    window.localStorage.removeItem(REVIEWS_STORAGE_KEY);
  } catch {
    // Sem efeito se o navegador bloquear o armazenamento local.
  }
  return [];
}

export function estimateStorageBytes(): number {
  try {
    const propsRaw = window.localStorage.getItem(STORAGE_KEY);
    const reviewsRaw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    const propsBytes = propsRaw ? new Blob([propsRaw]).size : 0;
    const reviewsBytes = reviewsRaw ? new Blob([reviewsRaw]).size : 0;
    return propsBytes + reviewsBytes;
  } catch {
    return 0;
  }
}

export function createBackupJson(properties: Property[], reviews: Review[]): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    properties: dehydrateProperties(properties),
    reviews,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(
  rawText: string,
): { ok: true; data: BackupPayload } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "O arquivo escolhido não tem um formato válido de cópia." };
    }

    const candidate = parsed as Record<string, unknown>;
    if (!Array.isArray(candidate.properties)) {
      return { ok: false, error: "O arquivo não contém a lista de imóveis esperada." };
    }

    const properties = candidate.properties.filter(isPropertyShape);
    if (properties.length === 0 && candidate.properties.length > 0) {
      return { ok: false, error: "Nenhum imóvel válido foi encontrado no arquivo." };
    }

    const rawReviews = Array.isArray(candidate.reviews) ? candidate.reviews : [];
    const reviews = rawReviews.filter(isReviewShape);

    return {
      ok: true,
      data: {
        version: 1,
        exportedAt:
          typeof candidate.exportedAt === "string"
            ? candidate.exportedAt
            : new Date().toISOString(),
        properties: hydrateProperties(properties),
        reviews,
      },
    };
  } catch {
    return { ok: false, error: "Não foi possível ler o arquivo JSON selecionado." };
  }
}

function isPropertyShape(value: unknown): value is Property {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  const map = candidate.map as Record<string, unknown> | undefined;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.slug === "string" &&
    typeof candidate.title === "string" &&
    (candidate.status === "publicado" || candidate.status === "rascunho") &&
    Array.isArray(candidate.media) &&
    candidate.media.every(
      (m) =>
        Boolean(m) &&
        typeof m === "object" &&
        typeof (m as Record<string, unknown>).id === "string" &&
        typeof (m as Record<string, unknown>).src === "string",
    ) &&
    Array.isArray(candidate.description) &&
    Array.isArray(candidate.differentials) &&
    typeof candidate.areaSqm === "number" &&
    Boolean(map && typeof map.lat === "number" && typeof map.lng === "number")
  );
}

function isReviewShape(value: unknown): value is Review {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  const rating = candidate.rating;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.authorName === "string" &&
    typeof candidate.comment === "string" &&
    typeof rating === "number" &&
    rating >= 1 &&
    rating <= 5 &&
    (candidate.status === "publicado" || candidate.status === "oculto") &&
    (candidate.propertyId === null || typeof candidate.propertyId === "string")
  );
}

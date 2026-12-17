import { DEMO_PROPERTIES } from "@/data/properties";
import { DEMO_MEDIA, DEMO_MEDIA_SOURCES } from "@/data/demoMedia";
import type { Property } from "@/types/property";
import type { Review } from "@/types/review";

/**
 * Camada de armazenamento local usada no modo de demonstração da área do corretor.
 * Em um ambiente com servidor, estas funções devem chamar as rotas reais de
 * catálogo, envio de mídia e remoção de arquivos.
 */
const STORAGE_KEY = "allan-sales:imoveis:v1";
const DEMO_MIGRATION_KEY = "allan-sales:demo-fotos:v2";
const REVIEWS_KEY = "allan-sales:avaliacoes:v1";

export type StorageResult = { ok: true } | { ok: false; error: string };

function storageError(error: unknown): StorageResult {
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return {
      ok: false,
      error: "O espaço deste navegador está cheio. Remova alguma imagem enviada antes de salvar.",
    };
  }
  return { ok: false, error: "Não foi possível salvar neste navegador. Verifique as permissões de armazenamento." };
}

function cloneDefaults(): Property[] {
  return DEMO_PROPERTIES.map((item) => ({
    ...item,
    description: [...item.description],
    differentials: [...item.differentials],
    media: item.media.map((m) => ({ ...m })),
    map: { ...item.map },
  }));
}

export function loadProperties(): { items: Property[]; fromLocalOverride: boolean; warning?: string } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: cloneDefaults(), fromLocalOverride: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        items: cloneDefaults(),
        fromLocalOverride: false,
        warning: "Os dados locais salvos anteriormente estavam incompletos e foram recarregados com os exemplos iniciais.",
      };
    }

    const valid = parsed.filter(isPropertyShape);
    if (valid.length === 0 && parsed.length > 0) {
      return {
        items: cloneDefaults(),
        fromLocalOverride: false,
        warning: "Os dados locais não puderam ser lidos. Os exemplos iniciais foram restaurados.",
      };
    }

    // Keep user uploads and this version's clearly labeled demonstration media.
    const sanitized = valid.map((item) => ({
      ...item,
      media: item.media.filter((photo) => photo.isUploaded === true || DEMO_MEDIA_SOURCES.has(photo.src)),
    }));
    const removedPhotos = sanitized.some((item, index) => item.media.length !== valid[index].media.length);
    const needsMigration = !window.localStorage.getItem(DEMO_MIGRATION_KEY);
    const migrated = needsMigration ? sanitized.map((item) => ({
      ...item,
      media: item.isDemo && item.media.length === 0 && DEMO_MEDIA[item.id]
        ? DEMO_MEDIA[item.id].map((photo) => ({ ...photo }))
        : item.media,
    })) : sanitized;
    if (needsMigration) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        window.localStorage.setItem(DEMO_MIGRATION_KEY, "1");
      } catch {
        return { items: migrated, fromLocalOverride: true, warning: "As fotos demonstrativas apareceram, mas não puderam ser salvas neste navegador." };
      }
    }
    return {
      items: migrated,
      fromLocalOverride: true,
      warning: removedPhotos
        ? "Fotos ilustrativas antigas foram atualizadas. As imagens enviadas por você foram mantidas."
        : undefined,
    };
  } catch {
    return {
      items: cloneDefaults(),
      fromLocalOverride: false,
      warning: "Não foi possível acessar o armazenamento deste navegador. Exibindo os exemplos iniciais.",
    };
  }
}

export function saveProperties(items: Property[]): StorageResult {
  try {
    const serialized = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.localStorage.setItem(DEMO_MIGRATION_KEY, "1");
    return { ok: true };
  } catch (error) {
    return storageError(error);
  }
}

export function resetProperties(): Property[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(DEMO_MIGRATION_KEY);
  } catch {
    // Sem efeito se o navegador bloquear o armazenamento local.
  }
  return cloneDefaults();
}

export function estimateStorageBytes(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const reviews = window.localStorage.getItem(REVIEWS_KEY);
    return new Blob([raw ?? "", reviews ?? ""]).size;
  } catch {
    return 0;
  }
}

// Reviews start empty: no example/testimonial is ever invented for the public site.
export function loadReviews(): { items: Review[]; warning?: string } {
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    if (!raw) return { items: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isReviewShape)) {
      return { items: [], warning: "As avaliações salvas não puderam ser lidas. Nenhuma foi exibida." };
    }
    return { items: parsed };
  } catch {
    return { items: [], warning: "Não foi possível ler as avaliações deste navegador." };
  }
}

export function saveReviews(items: Review[]): StorageResult {
  try {
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(items));
    return { ok: true };
  } catch (error) {
    return storageError(error);
  }
}

export function resetReviews(): StorageResult {
  try {
    window.localStorage.removeItem(REVIEWS_KEY);
    return { ok: true };
  } catch (error) {
    return storageError(error);
  }
}

function isReviewShape(value: unknown): value is Review {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    (item.propertyId === null || typeof item.propertyId === "string") &&
    typeof item.author === "string" &&
    typeof item.city === "string" &&
    typeof item.text === "string" &&
    typeof item.date === "string" &&
    typeof item.rating === "number" && Number.isInteger(item.rating) &&
    item.rating >= 1 && item.rating <= 5 &&
    (item.status === "rascunho" || item.status === "publicado") &&
    typeof item.confirmed === "boolean"
  );
}

function isPropertyShape(value: unknown): value is Property {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.slug === "string" &&
    typeof candidate.title === "string" &&
    Array.isArray(candidate.media) &&
    Array.isArray(candidate.description) &&
    Array.isArray(candidate.differentials) &&
    typeof candidate.areaSqm === "number"
  );
}

export type ReviewStatus = "publicado" | "oculto";

export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export type Review = {
  id: string;
  authorName: string;
  authorRole: string;
  rating: ReviewRating;
  comment: string;
  /** ID do imóvel relacionado ou null para avaliação geral do atendimento. */
  propertyId: string | null;
  source: string;
  date: string;
  status: ReviewStatus;
  featured: boolean;
  isDemo: boolean;
  updatedAt: string;
};

export const REVIEW_SOURCE_OPTIONS = [
  "Google",
  "WhatsApp",
  "Instagram",
  "Atendimento direto",
  "Outro",
] as const;

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  publicado: "Publicada",
  oculto: "Oculta",
};

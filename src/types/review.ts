export type Review = {
  id: string;
  propertyId: string | null;
  author: string;
  city: string;
  rating: number;
  text: string;
  date: string;
  status: "rascunho" | "publicado";
  confirmed: boolean;
};

/** Only confirmed, approved reviews of real published listings can appear publicly. */
export function isPublicReview(review: Review): boolean {
  return review.status === "publicado" && review.confirmed;
}
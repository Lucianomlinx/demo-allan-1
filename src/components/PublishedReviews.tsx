import { Stagger, StaggerItem } from "./Motion";
import { StarIcon } from "./Icons";
import type { Review } from "@/types/review";

export function PublishedReviews({ reviews, heading = "O que dizem sobre o atendimento" }: { reviews: Review[]; heading?: string }) {
  if (reviews.length === 0) return null;

  return <section aria-label="Avaliações confirmadas" className="border-t border-line pt-10">
    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-clay-deep">Relatos autorizados</p>
    <h2 className="mt-2 font-display text-[2rem] leading-tight text-forest">{heading}</h2>
    <Stagger className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
      {reviews.map((review) => <StaggerItem key={review.id}>
        <blockquote className="h-full border-t border-border pt-5">
          <div className="flex gap-0.5 text-accent-ink" aria-label={`${review.rating} de 5 estrelas`}>
            {Array.from({ length: 5 }, (_, index) => <StarIcon key={index} className={`h-4 w-4 ${index < review.rating ? "" : "text-line"}`} filled={index < review.rating} />)}
          </div>
          <p className="mt-4 whitespace-pre-line text-[0.94rem] leading-relaxed text-ink/85">“{review.text}”</p>
          <footer className="mt-5 border-t border-line pt-3 text-sm font-medium text-forest">
            {review.author}{review.city && <span className="font-normal text-muted"> · {review.city}</span>}
          </footer>
        </blockquote>
      </StaggerItem>)}
    </Stagger>
  </section>;
}
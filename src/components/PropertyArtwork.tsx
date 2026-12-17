import type { Property } from "@/types/property";

export function PropertyArtwork({ property, className = "" }: { property: Property; className?: string }) {
  const cover = property.media[0];
  return cover ? (
    <img src={cover.src} alt={cover.alt} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div role="img" aria-label={`Imagem ainda não disponível para ${property.title}`} className={`demo-art relative flex h-full w-full flex-col items-start justify-end overflow-hidden p-6 text-white ${className}`}>
      <span aria-hidden="true" className="absolute -top-32 -right-28 h-80 w-80 rounded-full border border-white/10" />
      <span aria-hidden="true" className="absolute -top-20 -right-16 h-80 w-80 rounded-full border border-white/10" />
      <span className="relative mb-4 h-px w-8 bg-accent" />
      <span className="relative max-w-xs font-display text-[1.7rem] leading-[1.12]">{property.title}</span>
      <span className="relative mt-2 text-[0.68rem] font-semibold uppercase tracking-[.12em] text-text-on-dark-muted">Imagem do imóvel a confirmar</span>
    </div>
  );
}
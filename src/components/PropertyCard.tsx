import { motion } from "motion/react";
import { formatArea, formatPropertyPrice } from "@/lib/format";
import { buildPropertyPath, Link } from "@/lib/router";
import { whatsappUrlForProperty } from "@/lib/whatsapp";
import { PURPOSE_LABELS, REGION_LABELS, type Property } from "@/types/property";
import { ArrowRightIcon, AreaIcon, BathIcon, BedIcon, MapPinIcon, WhatsAppIcon } from "./Icons";
import { PropertyArtwork } from "./PropertyArtwork";

export function PropertyCard({ property, wide = false }: { property: Property; wide?: boolean }) {
  const price = formatPropertyPrice(property);
  const href = buildPropertyPath(property.slug);

  return (
    <motion.article whileHover={{ y: -2 }} transition={{ duration: .2 }}
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] border border-border bg-surface shadow-[var(--shadow-card)] transition-[box-shadow] duration-200 hover:shadow-[var(--shadow-card-hover)] ${wide ? "lg:flex-row" : ""}`}>
      <div className={`relative aspect-[4/3] shrink-0 overflow-hidden bg-primary ${wide ? "lg:aspect-auto lg:w-[52%]" : ""}`}>
        <PropertyArtwork property={property} className="transition-transform duration-200 group-hover:scale-[1.015]" />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-dark/85 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[.08em] text-white backdrop-blur-sm">{property.stageLabel}</span>
          <span className="rounded-full bg-surface-elevated px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[.08em] text-primary">{PURPOSE_LABELS[property.purpose]}</span>
        </div>
        {property.isDemo && property.media.length > 0 && <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-dark/85 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[.08em] text-white backdrop-blur-sm">Foto ilustrativa</span>}
      </div>

      <div className={`flex min-w-0 flex-1 flex-col p-5 sm:p-6 ${wide ? "lg:justify-center lg:p-8" : ""}`}>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">
          <MapPinIcon className="h-4 w-4 shrink-0" /> {REGION_LABELS[property.region]}
        </p>
        <h3 className={`mt-3 font-sans font-semibold leading-snug text-primary ${wide ? "text-xl sm:text-2xl" : "text-lg"}`}>
          {property.title}
        </h3>
        {property.isDemo && <p className="mt-2 text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">Demonstração · não é oferta real</p>}
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-text-muted">{property.shortDescription}</p>

        <dl className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-y border-border py-3 text-[0.78rem] text-text-muted">
          <div className="flex items-center gap-1.5"><AreaIcon className="h-4 w-4 text-accent-ink" /><dt className="sr-only">Área</dt><dd>{formatArea(property.areaSqm)}</dd></div>
          <div className="flex items-center gap-1.5"><BedIcon className="h-4 w-4 text-accent-ink" /><dt className="sr-only">Quartos</dt><dd>{property.bedrooms} quartos</dd></div>
          <div><dt className="sr-only">Suítes</dt><dd>{property.suites} {property.suites === 1 ? "suíte" : "suítes"}</dd></div>
          <div className="flex items-center gap-1.5"><BathIcon className="h-4 w-4 text-accent-ink" /><dt className="sr-only">Banheiros</dt><dd>{property.bathrooms} banheiros</dd></div>
          <div><dt className="sr-only">Vagas</dt><dd>{property.parking} {property.parking === 1 ? "vaga" : "vagas"}</dd></div>
        </dl>

        <div className="mt-auto pt-5">
          <p className="font-sans text-xl font-semibold tabular-nums text-primary">{price.label}</p>
          <p className="mt-1 text-xs text-text-muted">{price.caption}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <a href={whatsappUrlForProperty(property)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-cta-action px-4 py-2 text-center text-[0.82rem] font-semibold text-white transition-colors duration-200 hover:bg-cta-action-hover">
              <WhatsAppIcon className="h-4 w-4" /> Receber plantas e valores
            </a>
            <Link to={href} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-primary px-4 py-2 text-[0.82rem] font-semibold text-primary transition-colors duration-200 hover:bg-primary hover:text-white">
              Ver detalhes <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
import {
  formatArea,
  formatCurrencyBRL,
  formatPropertyPrice,
  formatRating,
  pluralize,
} from "@/lib/format";
import { buildPropertyPath, Link } from "@/lib/router";
import { whatsappUrlForProperty } from "@/lib/whatsapp";
import { AVAILABILITY_LABELS, PURPOSE_LABELS, type Property } from "@/types/property";
import { cn } from "@/utils/cn";
import {
  AreaIcon,
  BathIcon,
  BedIcon,
  CarIcon,
  ImageIcon,
  MapPinIcon,
  StarIcon,
  WhatsAppIcon,
} from "./Icons";
import { PropertyMediaFallback } from "./ui";

export function PropertyCard({
  property,
  reviewSummary,
  featuredLead = false,
  onDark = false,
}: {
  property: Property;
  reviewSummary?: { count: number; average: number };
  featuredLead?: boolean;
  onDark?: boolean;
}) {
  const cover = property.media[0];
  const secondPhoto = property.media[1];
  const price = formatPropertyPrice(property);
  const href = buildPropertyPath(property.slug);
  const purposeLabel = PURPOSE_LABELS[property.purpose];
  const statusBadge =
    property.availability === "reservado" || property.availability === "vendido"
      ? AVAILABILITY_LABELS[property.availability]
      : property.stageLabel;
  const whatsappHref = whatsappUrlForProperty(
    property,
    "Gostaria de receber plantas e valores atualizados.",
  );

  const locationTag = `${property.neighborhoodLabel} · ${property.cityLabel}`;

  const feeParts: string[] = [];
  if (property.condoFee !== null && property.condoFee !== undefined) {
    feeParts.push(`Cond. ${formatCurrencyBRL(property.condoFee)}/mês`);
  }
  if (property.iptuFee !== null && property.iptuFee !== undefined) {
    feeParts.push(`IPTU ${formatCurrencyBRL(property.iptuFee)}/ano`);
  }

  const leadHighlights: { label: string; value: string }[] = [];
  if (featuredLead) {
    if (property.totalAreaSqm) {
      leadHighlights.push({ label: "Área total", value: formatArea(property.totalAreaSqm) });
    }
    if (property.sunPosition) {
      leadHighlights.push({ label: "Posição solar", value: property.sunPosition });
    }
    if (property.deliveryDate) {
      leadHighlights.push({
        label: "Previsão",
        value: property.deliveryDate.replace(/\s*\(modelo\)/i, ""),
      });
    }
  }

  return (
    <article
      className={cn(
        "group flex h-full min-w-0 flex-col overflow-hidden rounded-[4px] border bg-surface shadow-[var(--shadow-card)] transition-[transform,box-shadow,border-color] duration-250 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]",
        onDark
          ? "border-white/10 hover:border-accent/60"
          : "border-border hover:border-primary/40",
        featuredLead && "lg:grid lg:grid-cols-12 lg:items-stretch",
      )}
    >
      {/* Foto 4:3 em borda limpa (sem moldura interna, contraste direto com o rodapé claro do cartão) */}
      <div className={cn("min-w-0", featuredLead && "lg:col-span-6 xl:col-span-7")}>
        <Link
          to={href}
          aria-label={`Ver detalhes de ${property.title}`}
          className={cn(
            "relative block aspect-[4/3] w-full overflow-hidden bg-dark",
            featuredLead && "lg:h-full lg:min-h-[22rem] xl:min-h-[24rem]",
          )}
        >
          {cover ? (
            <>
              <img
                src={cover.src}
                alt={cover.alt}
                width={960}
                height={720}
                loading={featuredLead ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              {secondPhoto && (
                <img
                  src={secondPhoto.src}
                  alt=""
                  aria-hidden="true"
                  width={960}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100 lg:block"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-18 bg-gradient-to-t from-dark/75 via-dark/20 to-transparent"
              />
            </>
          ) : (
            <PropertyMediaFallback
              title={property.title}
              subtitle="Aguardando foto oficial"
              eyebrow={
                property.isDemo
                  ? featuredLead
                    ? "Destaque · demonstração"
                    : "Demonstração"
                  : featuredLead
                    ? "Destaque principal"
                    : "Empreendimento"
              }
              large={featuredLead}
            />
          )}

          {/* Selos superiores: situação à esquerda, objetivo à direita */}
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="caption-label max-w-[58%] truncate rounded-[2px] bg-dark/88 px-2.5 py-1 text-[0.625rem] text-white backdrop-blur-sm">
              {statusBadge}
            </span>
            {purposeLabel && (
              <span className="caption-label shrink-0 rounded-[2px] bg-surface/95 px-2.5 py-1 text-[0.625rem] text-text-primary backdrop-blur-sm">
                {purposeLabel}
              </span>
            )}
          </div>

          {/* Rodapé discreto da foto */}
          {cover && (property.isDemo || property.media.length > 1) && (
            <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
              {property.isDemo ? (
                <span className="min-w-0 truncate rounded-[2px] bg-dark/80 px-2 py-0.5 text-[0.625rem] font-medium text-white/90 backdrop-blur-sm">
                  Demonstração · imagem ilustrativa
                </span>
              ) : (
                <span />
              )}
              {property.media.length > 1 && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[2px] bg-dark/80 px-2 py-0.5 text-[0.6875rem] font-semibold text-white tabular-nums backdrop-blur-sm">
                  <ImageIcon className="h-3 w-3" />
                  {property.media.length}
                </span>
              )}
            </div>
          )}
        </Link>
      </div>

      {/* Painel claro inferior / lateral */}
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col bg-surface p-4 sm:p-5",
          featuredLead && "lg:col-span-6 lg:justify-between lg:p-6 xl:col-span-5 xl:p-7",
        )}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="caption-label inline-flex min-w-0 items-center gap-1.5 text-[0.6875rem] text-accent-ink">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{locationTag}</span>
            </p>
            <div className="flex shrink-0 items-center gap-1.5">
              {property.code && (
                <span className="caption-label rounded-[2px] bg-surface-elevated px-1.5 py-0.5 text-[0.6rem] text-text-muted tabular-nums">
                  {property.code}
                </span>
              )}
              {reviewSummary && reviewSummary.count > 0 && (
                <span className="inline-flex items-center gap-1 text-[0.75rem] font-semibold text-text-primary tabular-nums">
                  <StarIcon className="h-3.5 w-3.5 text-accent" filled />
                  {formatRating(reviewSummary.average)}
                </span>
              )}
            </div>
          </div>

          <h3
            className={cn(
              "mt-2 font-display text-[1.125rem] leading-[1.28] font-bold tracking-[-0.01em] text-text-primary transition-colors duration-200 group-hover:text-accent-ink sm:text-[1.2rem]",
              featuredLead && "sm:text-[1.45rem]",
            )}
          >
            <Link to={href}>{property.title}</Link>
          </h3>

          <p
            className={cn(
              "mt-1.5 text-[0.875rem] leading-[1.58] text-text-muted",
              featuredLead ? "line-clamp-3 sm:text-[0.9375rem]" : "line-clamp-2",
            )}
          >
            {property.shortDescription}
          </p>

          {/* Atributos: espaço, quartos/suítes, banheiros e vagas */}
          <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border py-2.5 text-[0.8125rem] font-medium text-text-primary tabular-nums">
            {property.areaSqm > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <AreaIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                <dt className="sr-only">Área privativa</dt>
                <dd>{formatArea(property.areaSqm)}</dd>
              </div>
            )}
            {property.bedrooms > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <BedIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                <dt className="sr-only">Quartos</dt>
                <dd>
                  {pluralize(property.bedrooms, "quarto", "quartos")}
                  {property.suites > 0
                    ? ` (${pluralize(property.suites, "suíte", "suítes")})`
                    : ""}
                </dd>
              </div>
            )}
            {property.bathrooms > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <BathIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                <dt className="sr-only">Banheiros</dt>
                <dd>{pluralize(property.bathrooms, "banheiro", "banheiros")}</dd>
              </div>
            )}
            {property.parking > 0 && (
              <div className="inline-flex items-center gap-1.5">
                <CarIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                <dt className="sr-only">Vagas</dt>
                <dd>{pluralize(property.parking, "vaga", "vagas")}</dd>
              </div>
            )}
          </dl>

          {/* Resumo extra no destaque principal */}
          {leadHighlights.length > 0 && (
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 rounded-[2px] border border-border bg-background px-3 py-2.5 text-[0.75rem] min-[380px]:grid-cols-3 min-[380px]:gap-2">
              {leadHighlights.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="caption-label truncate text-[0.6rem] text-accent-ink">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 truncate font-semibold text-text-primary tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Preço, encargos ilustrativos e botões */}
        <div className="mt-auto pt-4">
          <p className="font-display text-[1.1875rem] leading-tight font-bold text-text-primary tabular-nums sm:text-[1.25rem]">
            {price.label}
          </p>

          {feeParts.length > 0 && (
            <p className="mt-1 text-[0.75rem] font-medium text-text-primary/80 tabular-nums">
              {feeParts.join(" · ")}
            </p>
          )}
          <p className="mt-0.5 text-[0.75rem] leading-snug text-text-muted">{price.caption}</p>

          <div
            className={cn(
              "mt-4 flex flex-col gap-2",
              featuredLead && "sm:flex-row lg:flex-col xl:flex-row",
            )}
          >
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "btn-gold btn-sm w-full",
                featuredLead && "sm:flex-1 lg:w-full xl:flex-1",
              )}
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Receber plantas e valores</span>
            </a>
            <Link
              to={href}
              className={cn(
                "btn-secondary btn-sm w-full",
                featuredLead && "sm:w-auto lg:w-full xl:w-auto",
              )}
            >
              Ver detalhes
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

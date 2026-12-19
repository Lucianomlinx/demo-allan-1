import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type TouchEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AreaIcon,
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BathIcon,
  BedIcon,
  CalendarIcon,
  CarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  ExpandIcon,
  ExternalIcon,
  MapPinIcon,
  ShareIcon,
  ShieldCheckIcon,
  VideoIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { EASE_EXPO, Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { PropertyCard } from "@/components/PropertyCard";
import { StarRating } from "@/components/StarRating";
import { BrokerAvatar, Container, Eyebrow, PropertyMediaFallback } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  computeReviewStats,
  formatArea,
  formatCurrencyBRL,
  formatDateBR,
  formatPropertyPrice,
  formatRating,
  getSimilarProperties,
  pluralize,
} from "@/lib/format";
import { resolveVideoEmbed } from "@/lib/media";
import { buildPropertyPath, getShareableUrl, Link } from "@/lib/router";
import {
  buildPropertyMessage,
  buildVisitMessage,
  whatsappUrl,
  whatsappUrlForProperty,
} from "@/lib/whatsapp";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  PURPOSE_LABELS,
  TYPE_LABELS,
  type Property,
} from "@/types/property";
import type { Review } from "@/types/review";

export function PropertyDetailPage({
  slug,
  properties,
  reviews,
}: {
  slug: string;
  properties: Property[];
  reviews: Review[];
}) {
  const property = useMemo(
    () => properties.find((item) => item.slug === slug && item.status === "publicado") ?? null,
    [properties, slug],
  );

  useDocumentMeta(
    property
      ? `${property.title} | ${SITE_CONFIG.brand.name}`
      : `Imóvel não encontrado | ${SITE_CONFIG.brand.name}`,
    property
      ? `${property.shortDescription} Atendimento com ${SITE_CONFIG.brand.name} em ${SITE_CONFIG.brand.regionFull}.`
      : SITE_CONFIG.seo.defaultDescription,
  );

  if (!property) {
    return (
      <section className="bg-background py-20">
        <Container className="max-w-2xl text-center">
          <p className="caption-label text-accent-ink">Página não encontrada</p>
          <h1 className="mt-4 font-display text-[2.25rem] leading-tight font-semibold text-primary">
            Este imóvel não está disponível.
          </h1>
          <p className="mt-3 text-[1rem] leading-[1.65] text-text-muted">
            O endereço pode ter mudado ou o registro pode ter sido removido. Veja o catálogo
            completo ou fale com Allan Sales pelo WhatsApp.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/imoveis" className="btn-secondary">
              <ArrowLeftIcon className="h-4 w-4" />
              Voltar ao catálogo
            </Link>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Falar no WhatsApp
            </a>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <PropertyDetailContent
      key={property.id}
      property={property}
      all={properties}
      reviews={reviews}
    />
  );
}

function PropertyDetailContent({
  property,
  all,
  reviews,
}: {
  property: Property;
  all: Property[];
  reviews: Review[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"visita" | "interesse">("visita");
  const touchStartXRef = useRef<number | null>(null);

  const media = property.media;
  const currentMedia = media[activeIndex] ?? media[0];
  const price = formatPropertyPrice(property);
  const video = resolveVideoEmbed(property.videoUrl);
  const similar = useMemo(() => getSimilarProperties(property, all, 3), [property, all]);
  const shareUrl = getShareableUrl(buildPropertyPath(property.slug));

  const propertyReviews = useMemo(
    () =>
      reviews
        .filter((item) => item.status === "publicado" && item.propertyId === property.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [reviews, property.id],
  );
  const reviewStats = useMemo(() => computeReviewStats(propertyReviews), [propertyReviews]);

  const reviewSummaryByProperty = useMemo(() => {
    const grouped = new Map<string, Review[]>();
    for (const review of reviews) {
      if (review.status !== "publicado" || !review.propertyId) continue;
      const list = grouped.get(review.propertyId) ?? [];
      list.push(review);
      grouped.set(review.propertyId, list);
    }
    const result = new Map<string, { count: number; average: number }>();
    for (const [key, list] of grouped.entries()) {
      result.set(key, computeReviewStats(list));
    }
    return result;
  }, [reviews]);

  const technicalRows = useMemo(() => {
    const rows: { label: string; value: string }[] = [];
    if (property.code) rows.push({ label: "Código", value: property.code });
    if (property.builder) rows.push({ label: "Construtora", value: property.builder });
    if (property.deliveryDate) rows.push({ label: "Previsão de entrega", value: property.deliveryDate });
    if (property.availability && !(property.isDemo && property.availability === "sob-consulta")) {
      rows.push({
        label: "Disponibilidade",
        value: AVAILABILITY_LABELS[property.availability],
      });
    }
    if (property.totalAreaSqm) rows.push({ label: "Área total", value: formatArea(property.totalAreaSqm) });
    if (property.floor) rows.push({ label: "Andar / pavimento", value: property.floor });
    if (property.sunPosition) rows.push({ label: "Posição solar", value: property.sunPosition });
    if (property.condoFee !== null && property.condoFee !== undefined) {
      rows.push({ label: "Condomínio", value: `${formatCurrencyBRL(property.condoFee)} / mês` });
    }
    if (property.iptuFee !== null && property.iptuFee !== undefined) {
      rows.push({ label: "IPTU anual", value: `${formatCurrencyBRL(property.iptuFee)} / ano` });
    }
    for (const spec of property.specs ?? []) {
      if (spec.label.trim() && spec.value.trim()) {
        rows.push({ label: spec.label, value: spec.value });
      }
    }
    return rows;
  }, [property]);

  useEffect(() => {
    if (!lightboxOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowRight" && media.length > 1) {
        setActiveIndex((index) => (index + 1) % media.length);
      }
      if (event.key === "ArrowLeft" && media.length > 1) {
        setActiveIndex((index) => (index - 1 + media.length) % media.length);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, media.length]);

  function showPrevious() {
    if (media.length <= 1) return;
    setActiveIndex((index) => (index - 1 + media.length) % media.length);
  }

  function showNext() {
    if (media.length <= 1) return;
    setActiveIndex((index) => (index + 1) % media.length);
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    if (touchStartXRef.current === null || media.length <= 1) return;
    const endX = event.changedTouches[0]?.clientX;
    if (typeof endX !== "number") return;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (delta > 45) showPrevious();
    else if (delta < -45) showNext();
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback("Endereço copiado.");
      window.setTimeout(() => setShareFeedback(null), 2600);
    } catch {
      setShareFeedback("Não foi possível copiar automaticamente.");
    }
  }

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${property.title} | ${SITE_CONFIG.brand.name}`,
          text: property.shortDescription,
          url: shareUrl,
        });
        return;
      } catch {
        return;
      }
    }
    await handleCopyLink();
  }

  const bboxDelta = 0.025;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${
    property.map.lng - bboxDelta
  }%2C${property.map.lat - bboxDelta}%2C${property.map.lng + bboxDelta}%2C${
    property.map.lat + bboxDelta
  }&layer=mapnik&marker=${property.map.lat}%2C${property.map.lng}`;
  const osmExternalUrl = `https://www.openstreetmap.org/?mlat=${property.map.lat}&mlon=${property.map.lng}#map=${property.map.zoom}/${property.map.lat}/${property.map.lng}`;

  return (
    <>
      <section className="stone-dark relative overflow-hidden border-b border-white/10 py-8 text-white sm:py-10">
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />
        <Container className="relative">
          {/* Caminho e compartilhamento */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <nav aria-label="Caminho da página" className="min-w-0 break-words text-[0.8125rem] text-text-on-dark-muted">
              <Link to="/" className="hover:text-accent hover:underline">
                Início
              </Link>
              <span aria-hidden="true" className="mx-2 text-accent">
                /
              </span>
              <Link to="/imoveis" className="hover:text-accent hover:underline">
                Imóveis
              </Link>
              <span aria-hidden="true" className="mx-2 text-accent">
                /
              </span>
              <span className="font-semibold text-white">{property.title}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="btn-charcoal btn-sm"
              >
                <ShareIcon className="h-4 w-4 shrink-0" />
                Compartilhar
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="btn-charcoal btn-sm"
              >
                <CopyIcon className="h-4 w-4 shrink-0" />
                Copiar endereço
              </button>
              {shareFeedback && (
                <span role="status" className="text-[0.8125rem] font-semibold text-accent">
                  {shareFeedback}
                </span>
              )}
            </div>
          </div>

          <h1 className="mt-5 font-display text-[clamp(1.65rem,7vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.015em] break-words text-white">
            {property.title}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="caption-label inline-flex items-center gap-1.5 text-[0.6875rem] text-accent">
              <MapPinIcon className="h-4 w-4 shrink-0" />
              <span>
                {property.neighborhoodLabel} · {property.cityLabel}
              </span>
            </p>
            {reviewStats.count > 0 && (
              <a
                href={`#${property.slug}-avaliacoes`}
                onClick={(event) => {
                  event.preventDefault();
                  document
                    .getElementById(`${property.slug}-avaliacoes`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/15 bg-dark-surface px-2.5 py-1 text-[0.8125rem] font-semibold text-white tabular-nums transition-colors hover:border-accent"
              >
                <StarRating rating={reviewStats.average} size="xs" />
                <span>{formatRating(reviewStats.average)}</span>
                <span className="text-text-on-dark-muted">({reviewStats.count})</span>
              </a>
            )}
          </div>
        </Container>
      </section>

      <section className="bg-background py-8 sm:py-10 lg:py-12">
        <Container>
          {property.isDemo && (
            <div
              role="note"
              className="mb-5 flex items-start gap-2.5 rounded-[4px] border border-border border-l-2 border-l-accent bg-surface px-4 py-3 text-[0.8125rem] leading-relaxed text-text-muted sm:px-5"
            >
              <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
              <p>
                <strong className="font-semibold text-text-primary">Ficha de demonstração:</strong>{" "}
                imagens, valores (venda, condomínio e IPTU), medidas e características são
                ilustrativos. Este registro não representa um anúncio real nem oferta vigente.
                Solicite plantas e valores de opções reais pelo botão de atendimento.
              </p>
            </div>
          )}

          {/* Etiquetas do empreendimento */}
          <div>
          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              const seen = new Set<string>();
              const candidates: { text: string; className: string }[] = [
                {
                  text: property.stageLabel,
                  className: "caption-label rounded-[2px] bg-dark px-3 py-1 text-[0.6875rem] text-white",
                },
                ...(property.isDemo
                  ? [
                      {
                        text: "Demonstração",
                        className:
                          "caption-label rounded-[2px] border border-accent/65 bg-dark px-3 py-1 text-[0.6875rem] text-accent",
                      },
                    ]
                  : []),
                {
                  text: PURPOSE_LABELS[property.purpose],
                  className:
                    "caption-label rounded-[2px] bg-surface-elevated px-3 py-1 text-[0.6875rem] text-primary",
                },
                {
                  text: CATEGORY_LABELS[property.category],
                  className:
                    "caption-label rounded-[2px] border border-border bg-surface px-3 py-1 text-[0.6875rem] text-text-muted",
                },
                {
                  text: TYPE_LABELS[property.type],
                  className:
                    "caption-label rounded-[2px] border border-border bg-surface px-3 py-1 text-[0.6875rem] text-text-muted",
                },
                ...(property.code
                  ? [
                      {
                        text: `Ref. ${property.code}`,
                        className:
                          "caption-label rounded-[2px] border border-border bg-surface px-3 py-1 text-[0.6875rem] text-accent-ink tabular-nums",
                      },
                    ]
                  : []),
                ...(property.availability === "reservado" || property.availability === "vendido"
                  ? [
                      {
                        text: AVAILABILITY_LABELS[property.availability],
                        className:
                          "caption-label rounded-[2px] bg-primary px-3 py-1 text-[0.6875rem] text-white",
                      },
                    ]
                  : []),
              ];
              return candidates
                .filter((item) => {
                  const key = item.text
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .trim()
                    .toLowerCase();
                  if (!key || seen.has(key)) return false;
                  seen.add(key);
                  return true;
                })
                .map((item) => (
                  <span key={item.text} className={item.className}>
                    {item.text}
                  </span>
                ));
            })()}
          </div>

          </div>

        {/* Grade principal */}
        <div className="mt-7 grid gap-8 lg:mt-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="min-w-0 space-y-8 lg:col-span-7 lg:space-y-10 xl:col-span-8">
            {/* Galeria 4:3 com suporte a deslizar no celular */}
            <div>
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-border bg-dark shadow-[var(--shadow-card)]"
              >
                {currentMedia ? (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={currentMedia.id}
                      src={currentMedia.src}
                      alt={currentMedia.alt}
                      width={960}
                      height={720}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.26, ease: EASE_EXPO }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                ) : (
                  <PropertyMediaFallback
                    title={property.title}
                    subtitle={
                      property.isDemo
                        ? "As imagens oficiais entram após confirmação com Allan Sales."
                        : "Envie as fotos oficiais pelo painel administrativo."
                    }
                    eyebrow={property.isDemo ? "Demonstração · foto oficial a confirmar" : "Foto oficial a confirmar"}
                    large
                  />
                )}

                {media.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label="Foto anterior"
                      className="absolute top-1/2 left-2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-primary shadow transition-colors duration-200 hover:bg-white sm:left-3 sm:h-11 sm:w-11"
                    >
                      <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Próxima foto"
                      className="absolute top-1/2 right-2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-primary shadow transition-colors duration-200 hover:bg-white sm:right-3 sm:h-11 sm:w-11"
                    >
                      <ChevronRightIcon className="h-5 w-5" />
                    </button>
                  </>
                )}

                {currentMedia && (
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 sm:inset-x-3 sm:bottom-3">
                    <span className="min-w-0 truncate rounded-[4px] bg-dark/80 px-2.5 py-1 text-[0.72rem] font-semibold text-white tabular-nums backdrop-blur-sm sm:px-3 sm:text-[0.75rem]">
                      {activeIndex + 1} / {media.length}
                      {currentMedia.caption ? (
                        <span className="hidden min-[380px]:inline"> · {currentMedia.caption}</span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Ampliar foto"
                      className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] bg-surface/92 px-2.5 py-1.5 text-[0.72rem] font-semibold text-primary backdrop-blur-sm transition-colors duration-200 hover:bg-white sm:px-3 sm:text-[0.75rem]"
                    >
                      <ExpandIcon className="h-4 w-4 shrink-0" />
                      <span>Ampliar</span>
                    </button>
                  </div>
                )}
              </div>

              {media.length > 1 && (
                <div
                  className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:gap-2.5 sm:overflow-visible sm:pb-0"
                  role="group"
                  aria-label="Miniaturas da galeria"
                >
                  {media.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Ver foto ${index + 1}: ${item.caption ?? item.alt}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={`w-20 shrink-0 cursor-pointer overflow-hidden rounded-[2px] border-2 transition sm:w-auto ${
                        index === activeIndex
                          ? "border-primary opacity-100"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={item.src}
                        alt=""
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Características principais */}
            <div className="grid grid-cols-2 gap-3.5 rounded-[4px] border border-border bg-surface p-4 sm:grid-cols-3 sm:gap-4 sm:p-5 xl:grid-cols-6">
              <SpecCell
                icon={<AreaIcon className="h-4 w-4 text-accent-ink" />}
                label="Área"
                value={formatArea(property.areaSqm)}
              />
              {property.bedrooms > 0 && (
                <SpecCell
                  icon={<BedIcon className="h-4 w-4 text-accent-ink" />}
                  label="Quartos"
                  value={String(property.bedrooms)}
                />
              )}
              {property.suites > 0 && (
                <SpecCell
                  icon={<CheckIcon className="h-4 w-4 text-accent-ink" />}
                  label="Suítes"
                  value={String(property.suites)}
                />
              )}
              {property.bathrooms > 0 && (
                <SpecCell
                  icon={<BathIcon className="h-4 w-4 text-accent-ink" />}
                  label="Banheiros"
                  value={String(property.bathrooms)}
                />
              )}
              {property.parking > 0 && (
                <SpecCell
                  icon={<CarIcon className="h-4 w-4 text-accent-ink" />}
                  label="Vagas"
                  value={String(property.parking)}
                />
              )}
              <SpecCell
                icon={<CalendarIcon className="h-4 w-4 text-accent-ink" />}
                label="Estágio"
                value={property.stageLabel}
              />
            </div>

            {/* Informações técnicas e encargos */}
            {technicalRows.length > 0 && (
              <div className="rounded-[4px] border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-[1.5rem] leading-tight font-semibold text-primary">
                    Informações técnicas e encargos
                  </h2>
                  {property.isDemo && (
                    <span className="caption-label text-[0.625rem] text-accent-ink">
                      Dados ilustrativos
                    </span>
                  )}
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                  {technicalRows.map((row) => (
                    <div key={`${row.label}-${row.value}`} className="border-b border-border pb-2.5">
                      <dt className="caption-label text-[0.6875rem] text-accent-ink">
                        {row.label}
                      </dt>
                      <dd className="mt-1 text-[0.9375rem] font-semibold text-text-primary tabular-nums">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Descrição */}
            <div>
              <h2 className="font-display text-[1.75rem] leading-[1.12] font-semibold text-primary">
                Sobre este imóvel
              </h2>
              <p className="mt-1.5 text-[1rem] font-semibold text-accent-ink">
                {property.subtitle}
              </p>
              <div className="mt-4 space-y-3.5 text-[1rem] leading-[1.65] text-text-muted">
                {property.description.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Diferenciais */}
            {property.differentials.length > 0 && (
              <Reveal className="border-t border-border pt-8">
                <h2 className="font-display text-[1.75rem] leading-[1.12] font-semibold text-primary">
                  Diferenciais
                </h2>
                <Stagger className="mt-5 grid gap-3 sm:grid-cols-2" stagger={0.04}>
                  {property.differentials.map((item) => (
                    <StaggerItem key={item}>
                      <div className="flex h-full items-start gap-2.5 rounded-[4px] border border-border bg-surface px-4 py-3 text-[0.9375rem] text-text-primary">
                        <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-accent-ink" />
                        <span>{item}</span>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              </Reveal>
            )}

            {/* Vídeo */}
            <div className="border-t border-border pt-8">
              <h2 className="font-display text-[1.75rem] leading-[1.12] font-semibold text-primary">
                Vídeo de apresentação
              </h2>
              {video.kind === "iframe" && video.src ? (
                <div className="mt-4 overflow-hidden rounded-[4px] border border-border bg-dark">
                  <iframe
                    src={video.src}
                    title={`Vídeo de apresentação de ${property.title}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full border-0"
                  />
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-3 rounded-[4px] border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <VideoIcon className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" />
                    <div>
                      <p className="text-[0.9375rem] font-semibold text-text-primary">
                        Nenhum vídeo cadastrado para esta ficha.
                      </p>
                      <p className="mt-1 text-[0.875rem] leading-relaxed text-text-muted">
                        Quando houver vídeo autorizado, ele aparece aqui. Você também pode pedir
                        uma apresentação por vídeo ao vivo com Allan Sales.
                      </p>
                    </div>
                  </div>
                  <a
                    href={whatsappUrlForProperty(
                      property,
                      "Gostaria de agendar uma breve apresentação por vídeo.",
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary btn-sm shrink-0 self-start sm:self-center"
                  >
                    Pedir por vídeo
                  </a>
                </div>
              )}
            </div>

            {/* Localização e mapa */}
            <div className="border-t border-border pt-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[1.75rem] leading-[1.12] font-semibold text-primary">
                    Localização aproximada
                  </h2>
                  <p className="mt-1.5 text-[0.9375rem] text-text-muted">{property.map.label}</p>
                </div>
                <a
                  href={osmExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-primary underline decoration-accent underline-offset-4 hover:text-primary-hover"
                >
                  Abrir região no mapa
                  <ExternalIcon className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-4 overflow-hidden rounded-[4px] border border-border bg-surface">
                {mapLoaded ? (
                  <iframe
                    src={osmEmbedUrl}
                    title={`Mapa aproximado de ${property.title}`}
                    loading="lazy"
                    className="h-72 w-full border-0 sm:h-80"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                    <MapPinIcon className="h-6 w-6 text-accent-ink" />
                    <p className="max-w-md text-[0.9375rem] leading-relaxed text-text-muted">
                      Para manter o carregamento rápido no celular, o mapa da região só é aberto
                      quando você solicita.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMapLoaded(true)}
                      className="btn-primary btn-sm"
                    >
                      Carregar mapa da região
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2.5 text-[0.75rem] text-text-muted">
                {property.addressLabel ? `${property.addressLabel}. ` : ""}O marcador mostra apenas
                a região de referência. O endereço exato de imóveis reais é informado diretamente
                durante o atendimento.
              </p>
            </div>

            {/* Avaliações vinculadas */}
            {propertyReviews.length > 0 && (
              <Reveal className="scroll-mt-24 border-t border-border pt-8">
                <div
                  id={`${property.slug}-avaliacoes`}
                  className="flex flex-wrap items-end justify-between gap-4"
                >
                  <div>
                    <h2 className="font-display text-[1.75rem] leading-[1.12] font-semibold text-primary">
                      Avaliações sobre este imóvel
                    </h2>
                    <p className="mt-1 text-[0.875rem] text-text-muted">
                      Relatos autorizados cadastrados no atendimento de {SITE_CONFIG.brand.name}.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2.5 rounded-[4px] border border-border bg-surface px-3.5 py-2">
                    <span className="font-display text-[1.5rem] leading-none font-semibold text-primary tabular-nums">
                      {formatRating(reviewStats.average)}
                    </span>
                    <div className="leading-tight">
                      <StarRating rating={reviewStats.average} size="xs" />
                      <p className="text-[0.75rem] text-text-muted tabular-nums">
                        {pluralize(reviewStats.count, "avaliação", "avaliações")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {propertyReviews.map((review) => (
                    <article
                      key={review.id}
                      className="flex flex-col justify-between rounded-[4px] border border-border bg-surface p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <StarRating rating={review.rating} size="xs" />
                          {review.isDemo && (
                            <span className="caption-label rounded-[4px] bg-surface-elevated px-2 py-0.5 text-[0.625rem] text-accent-ink">
                              Demonstração
                            </span>
                          )}
                        </div>
                        <p className="mt-3 text-[0.9375rem] leading-[1.65] text-text-primary">
                          “{review.comment}”
                        </p>
                      </div>
                      <div className="mt-4 border-t border-border pt-3">
                        <p className="text-[0.875rem] font-semibold text-primary">
                          {review.authorName}
                        </p>
                        <p className="text-[0.75rem] text-text-muted">
                          {[review.authorRole, review.source, formatDateBR(review.date)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          {/* Coluna lateral de valor, agendamento e contato */}
          <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <div className="rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6">
              <p className="caption-label text-[0.6875rem] text-accent-ink">
                {property.isDemo ? "Valor de referência" : "Valor"}
              </p>
              <p className="mt-1.5 text-[1.625rem] leading-tight font-semibold text-primary tabular-nums">
                {price.label}
              </p>
              <p className="mt-1 text-[0.8125rem] text-text-muted">{price.caption}</p>

              {(property.condoFee !== null && property.condoFee !== undefined) ||
              (property.iptuFee !== null && property.iptuFee !== undefined) ? (
                <dl className="mt-3.5 grid grid-cols-2 gap-3 rounded-[4px] bg-surface-elevated px-3.5 py-2.5 text-[0.8125rem] tabular-nums">
                  {property.condoFee !== null && property.condoFee !== undefined && (
                    <div>
                      <dt className="caption-label text-[0.6rem] text-accent-ink">Condomínio</dt>
                      <dd className="mt-0.5 font-semibold text-text-primary">
                        {formatCurrencyBRL(property.condoFee)}/mês
                      </dd>
                    </div>
                  )}
                  {property.iptuFee !== null && property.iptuFee !== undefined && (
                    <div>
                      <dt className="caption-label text-[0.6rem] text-accent-ink">IPTU anual</dt>
                      <dd className="mt-0.5 font-semibold text-text-primary">
                        {formatCurrencyBRL(property.iptuFee)}/ano
                      </dd>
                    </div>
                  )}
                </dl>
              ) : null}

              <p className="mt-3 border-t border-border pt-3 text-[0.8125rem] font-medium text-text-muted tabular-nums">
                {[
                  property.areaSqm > 0 ? formatArea(property.areaSqm) : null,
                  property.bedrooms > 0 ? pluralize(property.bedrooms, "quarto", "quartos") : null,
                  property.suites > 0 ? pluralize(property.suites, "suíte", "suítes") : null,
                  property.parking > 0 ? pluralize(property.parking, "vaga", "vagas") : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <div className="mt-4 flex items-center gap-3 rounded-[4px] border border-border bg-surface-elevated p-3">
                <BrokerAvatar size="sm" alt="" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[0.875rem] font-semibold text-text-primary">
                    {SITE_CONFIG.brand.name}
                  </p>
                  <p className="mt-0.5 truncate text-[0.75rem] text-text-muted">
                    {SITE_CONFIG.brand.role}
                  </p>
                </div>
              </div>

              <a
                href={whatsappUrlForProperty(
                  property,
                  "Gostaria de receber plantas e valores atualizados.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-4 w-full"
              >
                <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                Receber plantas e valores
              </a>

              <div
                role="tablist"
                aria-label="Opções de contato para este imóvel"
                className="mt-6 grid grid-cols-2 rounded-[4px] border border-border bg-surface-elevated p-1"
              >
                {(
                  [
                    { id: "visita", label: "Agendar visita" },
                    { id: "interesse", label: "Tenho interesse" },
                  ] as const
                ).map((item) => {
                  const active = panelTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPanelTab(item.id)}
                      className={`relative z-0 min-h-[40px] cursor-pointer rounded-[4px] px-3 py-2 text-[0.8125rem] font-semibold transition-colors duration-200 ${
                        active ? "text-white" : "text-text-muted hover:text-primary"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="detail-panel-tab"
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                          className="absolute inset-0 -z-10 rounded-[4px] bg-primary"
                        />
                      )}
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={panelTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE_EXPO }}
                >
                  {panelTab === "visita" ? (
                    <VisitForm property={property} />
                  ) : (
                    <InterestForm property={property} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>

        {/* Imóveis semelhantes */}
        {similar.length > 0 && (
          <div className="mt-16 border-t border-border pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Eyebrow>Continue explorando</Eyebrow>
                <h2 className="mt-3 font-display text-[1.75rem] leading-[1.12] font-semibold text-primary sm:text-[2.25rem]">
                  Imóveis semelhantes
                </h2>
              </div>
              <Link to="/imoveis" className="btn-secondary btn-sm">
                Ver todo o catálogo
                <ArrowRightIcon className="h-4 w-4 shrink-0" />
              </Link>
            </div>

            <Stagger className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
              {similar.map((item) => (
                <StaggerItem key={item.id}>
                  <PropertyCard
                    property={item}
                    reviewSummary={reviewSummaryByProperty.get(item.id)}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        )}
      </Container>

      {/* Ampliação da foto em tela cheia */}
      <AnimatePresence>
        {lightboxOpen && currentMedia && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Visualização ampliada da foto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_EXPO }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setLightboxOpen(false);
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-dark/95 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] backdrop-blur-sm sm:p-8"
          >
            <div className="flex w-full max-w-5xl items-center justify-between gap-3 pb-3 text-background">
              <p className="min-w-0 truncate text-[0.8125rem] text-text-on-dark-muted tabular-nums sm:text-[0.875rem]">
                {activeIndex + 1} / {media.length}
                {currentMedia.caption ? ` · ${currentMedia.caption}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Fechar ampliação"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-white/10"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex w-full max-w-5xl items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={currentMedia.id}
                  src={currentMedia.src}
                  alt={currentMedia.alt}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_EXPO }}
                  className="max-h-[75dvh] w-auto rounded-[4px] object-contain"
                />
              </AnimatePresence>
              {media.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Foto anterior"
                    className="absolute top-1/2 left-2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-primary transition-colors hover:bg-white sm:left-4"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Próxima foto"
                    className="absolute top-1/2 right-2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/92 text-primary transition-colors hover:bg-white sm:right-4"
                  >
                    <ChevronRightIcon className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </section>
    </>
  );
}

function SpecCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="caption-label flex items-center gap-1.5 text-[0.6875rem] text-accent-ink">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="break-words text-[0.9375rem] font-semibold text-text-primary tabular-nums">
        {value}
      </p>
    </div>
  );
}

function VisitForm({ property }: { property: Property }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [turno, setTurno] = useState("Manhã");
  const [formato, setFormato] = useState("Presencial");
  const [recado, setRecado] = useState("");
  const [error, setError] = useState(false);
  const [ready, setReady] = useState<{ url: string; message: string } | null>(null);
  const nomeRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nome.trim()) {
      setError(true);
      nomeRef.current?.focus();
      return;
    }
    const message = buildVisitMessage(property, { nome, data, turno, formato, recado });
    const url = whatsappUrl(message);
    setReady({ url, message });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-3.5">
      <div>
        <label htmlFor={`${id}-nome`} className="block text-[0.8125rem] font-semibold text-text-primary">
          Seu nome <span className="text-primary">*</span>
        </label>
        <input
          ref={nomeRef}
          id={`${id}-nome`}
          type="text"
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            if (error) setError(false);
          }}
          aria-invalid={error ? true : undefined}
          placeholder="Como prefere ser chamado"
          className="field field-compact mt-1"
        />
        {error && (
          <p role="alert" className="mt-1 text-[0.75rem] font-semibold text-primary">
            Informe o seu nome para enviar a sugestão de visita.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor={`${id}-data`} className="block text-[0.8125rem] font-semibold text-text-primary">
            Data sugerida
          </label>
          <input
            id={`${id}-data`}
            type="date"
            value={data}
            onChange={(event) => setData(event.target.value)}
            className="field field-compact mt-1"
          />
        </div>
        <div className="min-w-0">
          <label htmlFor={`${id}-turno`} className="block text-[0.8125rem] font-semibold text-text-primary">
            Período
          </label>
          <div className="relative mt-1">
            <select
              id={`${id}-turno`}
              value={turno}
              onChange={(event) => setTurno(event.target.value)}
              className="field field-compact appearance-none pr-8"
            >
              <option value="Manhã">Manhã</option>
              <option value="Tarde">Tarde</option>
              <option value="A combinar">A combinar</option>
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-formato`} className="block text-[0.8125rem] font-semibold text-text-primary">
          Formato
        </label>
        <div className="relative mt-1">
          <select
            id={`${id}-formato`}
            value={formato}
            onChange={(event) => setFormato(event.target.value)}
            className="field field-compact appearance-none pr-8"
          >
            <option value="Presencial">Presencial</option>
            <option value="Por vídeo">Por vídeo</option>
          </select>
          <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-recado`} className="block text-[0.8125rem] font-semibold text-text-primary">
          Observação
        </label>
        <textarea
          id={`${id}-recado`}
          rows={2}
          value={recado}
          onChange={(event) => setRecado(event.target.value)}
          placeholder="Opcional: melhor horário ou dúvida"
          className="field field-compact mt-1 resize-y"
        />
      </div>

      <button type="submit" className="btn-secondary btn-sm w-full">
        <CalendarIcon className="h-4 w-4 shrink-0" />
        Combinar visita pelo WhatsApp
      </button>

      {ready && <PreparedMessageBox url={ready.url} message={ready.message} />}
    </form>
  );
}

function InterestForm({ property }: { property: Property }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [nome, setNome] = useState("");
  const [recado, setRecado] = useState("");
  const [error, setError] = useState(false);
  const [ready, setReady] = useState<{ url: string; message: string } | null>(null);
  const nomeRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!nome.trim()) {
      setError(true);
      nomeRef.current?.focus();
      return;
    }
    const message = buildPropertyMessage(property, recado, nome);
    const url = whatsappUrl(message);
    setReady({ url, message });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-3.5">
      <div>
        <label htmlFor={`${id}-nome`} className="block text-[0.8125rem] font-semibold text-text-primary">
          Seu nome <span className="text-primary">*</span>
        </label>
        <input
          ref={nomeRef}
          id={`${id}-nome`}
          type="text"
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            if (error) setError(false);
          }}
          aria-invalid={error ? true : undefined}
          placeholder="Como prefere ser chamado"
          className="field field-compact mt-1"
        />
        {error && (
          <p role="alert" className="mt-1 text-[0.75rem] font-semibold text-primary">
            Informe o seu nome para continuar.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-recado`} className="block text-[0.8125rem] font-semibold text-text-primary">
          Sua dúvida ou mensagem
        </label>
        <textarea
          id={`${id}-recado`}
          rows={3}
          value={recado}
          onChange={(event) => setRecado(event.target.value)}
          placeholder="Ex.: quero receber plantas e valores de opções reais."
          className="field field-compact mt-1 resize-y"
        />
      </div>

      <button type="submit" className="btn-secondary btn-sm w-full">
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        Enviar interesse no WhatsApp
      </button>

      {ready && <PreparedMessageBox url={ready.url} message={ready.message} />}
    </form>
  );
}

function PreparedMessageBox({ url, message }: { url: string; message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-[4px] border border-border bg-surface-elevated p-3.5 text-[0.8125rem]"
    >
      <p className="font-semibold text-primary">Mensagem pronta para envio.</p>
      <pre className="mt-2 max-h-36 overflow-auto rounded-lg border border-border bg-surface p-2 font-sans text-[0.75rem] leading-relaxed break-words whitespace-pre-wrap text-text-primary">
        {message}
      </pre>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4"
      >
        Abrir WhatsApp novamente
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}

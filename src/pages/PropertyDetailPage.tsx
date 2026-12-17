import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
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
  InfoIcon,
  MapPinIcon,
  ShareIcon,
  VideoIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { EASE_EXPO, Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyArtwork } from "@/components/PropertyArtwork";
import { PublishedReviews } from "@/components/PublishedReviews";
import { BrokerAvatar, Container } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  formatArea,
  formatPropertyPrice,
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
  CATEGORY_LABELS,
  PURPOSE_LABELS,
  REGION_LABELS,
  TYPE_LABELS,
  type Property,
} from "@/types/property";
import { isPublicReview, type Review } from "@/types/review";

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
      <section className="bg-cream py-20">
        <Container className="max-w-2xl text-center">
          <p className="text-[0.7rem] font-medium tracking-[0.2em] text-clay-deep uppercase">
            Página não encontrada
          </p>
          <h1 className="mt-4 font-display text-[2.4rem] leading-tight text-forest">
            Este imóvel não está disponível.
          </h1>
          <p className="mt-3 text-[0.96rem] leading-relaxed text-muted">
            O endereço pode ter mudado ou o registro pode ter sido removido. Veja o catálogo
            completo ou fale com Allan Sales pelo WhatsApp.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/imoveis"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-6 py-3 text-[0.9rem] font-medium text-forest transition hover:border-forest"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Voltar ao catálogo
            </Link>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-cta-action px-6 py-3 text-[0.9rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Falar no WhatsApp
            </a>
          </div>
        </Container>
      </section>
    );
  }

  return <PropertyDetailContent key={property.id} property={property} all={properties} reviews={reviews} />;
}

function PropertyDetailContent({ property, all, reviews }: { property: Property; all: Property[]; reviews: Review[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"visita" | "interesse">("visita");

  const media = property.media;
  const currentMedia = media[activeIndex] ?? media[0];
  const price = formatPropertyPrice(property);
  const video = resolveVideoEmbed(property.videoUrl);
  const similar = useMemo(() => getSimilarProperties(property, all, 3), [property, all]);
  const publicReviews = property.isDemo ? [] : reviews.filter((review) =>
    review.propertyId === property.id && isPublicReview(review),
  );
  const shareUrl = getShareableUrl(buildPropertyPath(property.slug));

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
    <section className="bg-cream py-8 sm:py-12 lg:py-14">
      <Container>
        {/* Navegação de retorno e compartilhamento */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Caminho da página" className="text-[0.78rem] text-muted">
            <Link to="/" className="hover:text-forest hover:underline">
              Início
            </Link>
            <span aria-hidden="true" className="mx-2 text-clay-deep">
              /
            </span>
            <Link to="/imoveis" className="hover:text-forest hover:underline">
              Imóveis
            </Link>
            <span aria-hidden="true" className="mx-2 text-clay-deep">
              /
            </span>
            <span className="text-forest">{property.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3.5 py-2 text-[0.78rem] font-medium text-forest transition hover:border-forest"
            >
              <ShareIcon className="h-3.5 w-3.5" />
              Compartilhar
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3.5 py-2 text-[0.78rem] font-medium text-forest transition hover:border-forest"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              Copiar endereço
            </button>
            {shareFeedback && (
              <span role="status" className="text-[0.76rem] font-medium text-clay-deep">
                {shareFeedback}
              </span>
            )}
          </div>
        </div>

        {property.isDemo && (
          <div
            role="note"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-dashed border-clay/65 bg-paper px-4 py-3.5 text-[0.83rem] leading-relaxed text-ink/85 sm:px-5"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay-deep" />
            <p>
              <strong className="font-semibold text-forest">Ficha de demonstração:</strong>{" "}
              fotos, valores e características são exemplos, não um anúncio real.
              <span className="hidden sm:inline"> As imagens não pertencem a este imóvel. Consulte Allan Sales para conhecer opções reais disponíveis.</span>
            </p>
          </div>
        )}

        {/* Cabeçalho do imóvel */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            {property.isDemo && (
              <span className="rounded-full bg-forest px-3 py-1 text-[0.65rem] font-semibold tracking-[0.14em] text-clay-light uppercase">
                Demonstração
              </span>
            )}
            <span className="rounded-full border border-line bg-paper px-3 py-1 text-[0.66rem] font-medium tracking-[0.12em] text-forest uppercase">
              {CATEGORY_LABELS[property.category]}
            </span>
            <span className="rounded-full border border-line bg-paper px-3 py-1 text-[0.66rem] font-medium tracking-[0.12em] text-muted uppercase">
              {TYPE_LABELS[property.type]}
            </span>
            <span className="rounded-full border border-line bg-paper px-3 py-1 text-[0.66rem] font-medium tracking-[0.12em] text-muted uppercase">
              Para {PURPOSE_LABELS[property.purpose].toLowerCase()}
            </span>
          </div>

          <h1 className="mt-4 font-display text-[2.2rem] leading-[1.03] text-forest sm:text-[3rem] lg:text-[3.4rem]">
            {property.title}
          </h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[0.9rem] text-muted">
            <MapPinIcon className="h-4 w-4 shrink-0 text-clay-deep" />
            <span>
              {property.neighborhoodLabel} · {REGION_LABELS[property.region]}
            </span>
          </p>
        </div>

        {/* Grade principal: conteúdo à esquerda, contato fixo à direita */}
        <div className="mt-8 grid gap-10 xl:grid-cols-12 xl:items-start">
          <div className="min-w-0 space-y-10 xl:col-span-8">
            {/* Galeria */}
            <div>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[1.25rem] bg-sand shadow-soft ring-1 ring-forest/10">
                {currentMedia ? (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={currentMedia.id}
                      src={currentMedia.src}
                      alt={currentMedia.alt}
                      width={960}
                      height={640}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_EXPO }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                ) : (
                  <PropertyArtwork property={property} />
                )}

                {property.isDemo && currentMedia && (
                  <span className="absolute top-3 right-3 rounded-full bg-dark/85 px-3 py-1.5 text-[0.67rem] font-semibold uppercase tracking-[.08em] text-white backdrop-blur-sm">
                    Foto ilustrativa
                  </span>
                )}

                {media.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label="Foto anterior"
                      className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-forest shadow transition hover:bg-white"
                    >
                      <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Próxima foto"
                      className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-paper/90 text-forest shadow transition hover:bg-white"
                    >
                      <ChevronRightIcon className="h-5 w-5" />
                    </button>
                  </>
                )}

                {currentMedia && (
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                    <span className="min-w-0 max-w-[70%] truncate rounded-full bg-forest-deep/80 px-3 py-1 text-[0.72rem] font-medium text-cream backdrop-blur-sm sm:max-w-[80%]">
                      {activeIndex + 1} / {media.length}
                      {currentMedia.caption ? ` · ${currentMedia.caption}` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-paper/92 px-3 py-1.5 text-[0.74rem] font-medium text-forest backdrop-blur-sm transition hover:bg-white"
                    >
                      <ExpandIcon className="h-3.5 w-3.5" />
                      Ampliar
                    </button>
                  </div>
                )}
              </div>

              {media.length > 1 && (
                <div
                  className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-5"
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
                      className={`cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                        index === activeIndex
                          ? "border-forest opacity-100"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={item.src}
                        alt=""
                        loading="lazy"
                        className="aspect-[3/2] w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Características principais */}
            <div className="grid grid-cols-2 gap-3 rounded-[1.25rem] border border-line bg-paper p-5 sm:grid-cols-3 lg:grid-cols-6">
              <SpecCell
                icon={<AreaIcon className="h-4 w-4 text-clay-deep" />}
                label="Área"
                value={formatArea(property.areaSqm)}
              />
              <SpecCell
                icon={<BedIcon className="h-4 w-4 text-clay-deep" />}
                label="Quartos"
                value={String(property.bedrooms)}
              />
              <SpecCell
                icon={<CheckIcon className="h-4 w-4 text-clay-deep" />}
                label="Suítes"
                value={String(property.suites)}
              />
              <SpecCell
                icon={<BathIcon className="h-4 w-4 text-clay-deep" />}
                label="Banheiros"
                value={String(property.bathrooms)}
              />
              <SpecCell
                icon={<CarIcon className="h-4 w-4 text-clay-deep" />}
                label="Vagas"
                value={String(property.parking)}
              />
              <SpecCell
                icon={<CalendarIcon className="h-4 w-4 text-clay-deep" />}
                label="Estágio"
                value={property.stageLabel}
              />
            </div>

            {/* Descrição */}
            <div>
              <h2 className="font-display text-[1.9rem] leading-tight text-forest">
                Sobre este imóvel
              </h2>
              <p className="mt-1.5 text-[0.95rem] font-medium text-clay-deep">
                {property.subtitle}
              </p>
              <div className="mt-4 space-y-3.5 text-[0.97rem] leading-[1.78] text-muted">
                {property.description.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Diferenciais */}
            {property.differentials.length > 0 && (
              <Reveal className="border-t border-line pt-8">
                <h2 className="font-display text-[1.9rem] leading-tight text-forest">
                  Diferenciais
                </h2>
                <Stagger className="mt-5 grid gap-3 sm:grid-cols-2" stagger={0.045}>
                  {property.differentials.map((item) => (
                    <StaggerItem key={item}>
                      <div className="flex h-full items-start gap-2.5 rounded-xl border border-line/80 bg-paper px-4 py-3 text-[0.9rem] text-ink/85">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay-deep" />
                        <span>{item}</span>
                      </div>
                    </StaggerItem>
                  ))}
                </Stagger>
              </Reveal>
            )}

            {/* Vídeo */}
            <div className="border-t border-line pt-8">
              <h2 className="font-display text-[1.9rem] leading-tight text-forest">
                Vídeo de apresentação
              </h2>
              {video.kind === "iframe" && video.src ? (
                <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-forest-deep">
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
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-line bg-paper p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <VideoIcon className="mt-0.5 h-5 w-5 shrink-0 text-clay-deep" />
                    <div>
                      <p className="text-[0.92rem] font-medium text-forest">
                        Nenhum vídeo cadastrado para esta ficha.
                      </p>
                      <p className="mt-1 text-[0.83rem] leading-relaxed text-muted">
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
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-cta-action px-4 py-2 text-[0.8rem] font-semibold text-white transition-colors duration-200 hover:bg-cta-action-hover sm:self-center"
                  >
                    Pedir por vídeo
                  </a>
                </div>
              )}
            </div>

            {/* Localização e mapa */}
            <div className="border-t border-line pt-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[1.9rem] leading-tight text-forest">
                    Localização aproximada
                  </h2>
                  <p className="mt-1.5 text-[0.88rem] text-muted">{property.map.label}</p>
                </div>
                <a
                  href={osmExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-forest underline decoration-clay/60 underline-offset-4 hover:decoration-forest"
                >
                  Abrir região no mapa
                  <ExternalIcon className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper">
                {mapLoaded ? (
                  <iframe
                    src={osmEmbedUrl}
                    title={`Mapa aproximado de ${property.title}`}
                    loading="lazy"
                    className="h-72 w-full border-0 sm:h-80"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                    <MapPinIcon className="h-7 w-7 text-clay-deep" />
                    <p className="max-w-md text-[0.9rem] leading-relaxed text-muted">
                      Para manter o carregamento rápido no celular, o mapa da região só é aberto
                      quando você solicita.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMapLoaded(true)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-[0.86rem] font-medium text-cream transition hover:bg-forest-deep"
                    >
                      Carregar mapa da região
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2.5 text-[0.74rem] text-muted">
                O marcador mostra apenas a região de referência. O endereço exato de imóveis reais
                é informado diretamente durante o atendimento.
              </p>
            </div>
          </div>

          {/* Coluna lateral de valor, agendamento e contato */}
          <aside className="min-w-0 xl:sticky xl:top-24 xl:col-span-4">
            <div className="rounded-[1.25rem] border border-line bg-paper p-6 shadow-soft">
              <p className="text-[0.68rem] font-medium tracking-[0.16em] text-muted uppercase">
                {property.isDemo ? "Valor de referência" : "Investimento"}
              </p>
              <p className="mt-1.5 font-sans text-[1.75rem] font-semibold leading-none tabular-nums text-forest">
                {price.label}
              </p>
              <p className="mt-1.5 text-[0.78rem] text-clay-deep">{price.caption}</p>

              <p className="mt-3 border-t border-line/80 pt-3 text-[0.8rem] text-muted">
                {formatArea(property.areaSqm)} · {pluralize(property.bedrooms, "quarto", "quartos")}
                {property.suites > 0
                  ? ` · ${pluralize(property.suites, "suíte", "suítes")}`
                  : ""}
              </p>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line/80 bg-cream/70 p-3">
                <BrokerAvatar size="sm" alt="" />
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[0.84rem] font-semibold text-forest">
                    {SITE_CONFIG.brand.name}
                  </p>
                  <p className="mt-0.5 truncate text-[0.72rem] text-muted">
                    {SITE_CONFIG.brand.specialty}
                  </p>
                </div>
              </div>

              <motion.a
                href={whatsappUrlForProperty(property)}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18, ease: EASE_EXPO }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-cta-action px-5 py-3.5 text-[0.92rem] font-semibold text-white transition-colors duration-200 hover:bg-cta-action-hover"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Receber plantas e valores
              </motion.a>

              <div
                role="tablist"
                aria-label="Opções de contato para este imóvel"
                className="mt-6 grid grid-cols-2 rounded-full border border-line bg-cream p-1"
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
                      className={`relative z-0 min-h-11 cursor-pointer rounded-full px-3 py-2 text-[0.8rem] font-medium transition-colors ${
                        active ? "text-forest" : "text-muted hover:text-forest"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="detail-contact-tab"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-paper shadow-sm"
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
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: EASE_EXPO }}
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

        {publicReviews.length > 0 && <div className="mt-14"><PublishedReviews reviews={publicReviews} heading="Avaliações sobre este imóvel" /></div>}

        {/* Imóveis semelhantes */}
        {similar.length > 0 && (
          <div className="mt-16 border-t border-line pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-medium tracking-[0.2em] text-clay-deep uppercase">
                  Continue explorando
                </p>
                <h2 className="mt-2 font-display text-[2rem] leading-tight text-forest sm:text-[2.4rem]">
                  Imóveis semelhantes
                </h2>
              </div>
              <Link
                to="/imoveis"
                className="inline-flex items-center gap-1.5 text-[0.86rem] font-medium text-forest underline decoration-clay/60 underline-offset-4 hover:decoration-forest"
              >
                Ver todo o catálogo
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <Stagger className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
              {similar.map((item) => (
                <StaggerItem key={item.id}>
                  <PropertyCard property={item} />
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
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-forest-deep/95 p-4 backdrop-blur-sm sm:p-8"
          >
            <div className="flex w-full max-w-5xl items-center justify-between gap-4 pb-3 text-cream">
              <p className="text-[0.82rem] text-cream/80">
                {activeIndex + 1} / {media.length}
                {currentMedia.caption ? ` · ${currentMedia.caption}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Fechar ampliação"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-cream/25 text-cream transition hover:bg-cream/10"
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
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: EASE_EXPO }}
                  className="max-h-[78vh] w-auto rounded-xl object-contain shadow-2xl"
                />
              </AnimatePresence>
              {media.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Foto anterior"
                    className="absolute top-1/2 left-2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-cream/90 text-forest transition hover:bg-white sm:left-4"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Próxima foto"
                    className="absolute top-1/2 right-2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-cream/90 text-forest transition hover:bg-white sm:right-4"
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
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-[0.7rem] tracking-[0.1em] text-muted uppercase">
        {icon}
        <span>{label}</span>
      </div>
      <p className="text-[0.9rem] font-medium text-forest">{value}</p>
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
        <label htmlFor={`${id}-nome`} className="block text-[0.78rem] font-medium text-forest">
          Seu nome <span className="text-clay-deep">*</span>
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
          <p role="alert" className="mt-1 text-[0.76rem] font-medium text-clay-deep">
            Informe o seu nome para enviar a sugestão de visita.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label htmlFor={`${id}-data`} className="block text-[0.78rem] font-medium text-forest">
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
        <div>
          <label htmlFor={`${id}-turno`} className="block text-[0.78rem] font-medium text-forest">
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
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-formato`} className="block text-[0.78rem] font-medium text-forest">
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
          <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-recado`} className="block text-[0.78rem] font-medium text-forest">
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

      <button
        type="submit"
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cta-action px-5 py-3 text-[0.86rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
      >
        <CalendarIcon className="h-4 w-4" />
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
        <label htmlFor={`${id}-nome`} className="block text-[0.78rem] font-medium text-forest">
          Seu nome <span className="text-clay-deep">*</span>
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
          <p role="alert" className="mt-1 text-[0.76rem] font-medium text-clay-deep">
            Informe o seu nome para continuar.
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-recado`} className="block text-[0.78rem] font-medium text-forest">
          Sua dúvida ou mensagem
        </label>
        <textarea
          id={`${id}-recado`}
          rows={3}
          value={recado}
          onChange={(event) => setRecado(event.target.value)}
          placeholder="Ex.: quero conhecer opções reais com esta metragem."
          className="field field-compact mt-1 resize-y"
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cta-action px-5 py-3 text-[0.86rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
      >
        <WhatsAppIcon className="h-4 w-4" />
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
      className="rounded-xl border border-forest/20 bg-cream p-3.5 text-[0.78rem]"
    >
      <p className="font-medium text-forest">Mensagem pronta para envio.</p>
      <pre className="mt-2 max-h-36 overflow-auto rounded-lg border border-line bg-white/80 p-2 font-sans text-[0.74rem] leading-relaxed break-words whitespace-pre-wrap text-ink/80">
        {message}
      </pre>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 inline-flex items-center gap-1.5 font-medium text-forest underline underline-offset-4"
      >
        Abrir WhatsApp novamente
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}

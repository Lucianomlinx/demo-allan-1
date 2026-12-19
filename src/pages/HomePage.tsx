import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ContactForm } from "@/components/ContactForm";
import { DemoNotice } from "@/components/DemoNotice";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  InstagramIcon,
  KeyRoundIcon,
  MapPinIcon,
  MessageIcon,
  PhoneIcon,
  SearchIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import {
  AccordionItem,
  AnimatedCounter,
  EASE_EXPO,
  HeroBackdrop,
  MaskLine,
  Reveal,
  RevealRule,
  Stagger,
  StaggerItem,
} from "@/components/Motion";
import { PropertyCard } from "@/components/PropertyCard";
import { StarRating } from "@/components/StarRating";
import { BrokerAvatar, Container, Eyebrow } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  computeReviewStats,
  formatDateBR,
  formatRating,
  pluralize,
} from "@/lib/format";
import { BROKER_CUTOUT, BROKER_PHOTO, STOCK_IMAGES } from "@/lib/media";
import { buildCatalogPath, buildPropertyPath, Link, useRouter } from "@/lib/router";
import {
  FAQS,
  REGION_CARDS,
  SERVICE_PILLARS,
  STEPS,
  TRUST_PILLARS,
} from "@/lib/site";
import { whatsappUrl, whatsappUrlAbout } from "@/lib/whatsapp";
import {
  BEDROOM_OPTIONS,
  PURPOSE_LABELS,
  REGION_LABELS,
  TYPE_LABELS,
  type Property,
  type PropertyPurpose,
  type PropertyRegion,
  type PropertyType,
} from "@/types/property";
import type { Review } from "@/types/review";
import { cn } from "@/utils/cn";

const PURPOSE_TABS: { value: PropertyPurpose | ""; label: string }[] = [
  { value: "", label: "Todos" },
  { value: "morar", label: "Morar" },
  { value: "investir", label: "Investir" },
  { value: "segunda-residencia", label: "Lazer" },
  { value: "comercial", label: "Sala comercial" },
];

function PillarDuotoneIcon({ name }: { name: (typeof SERVICE_PILLARS)[number]["icon"] }) {
  const Icon =
    name === "building"
      ? BuildingIcon
      : name === "trending"
        ? TrendingUpIcon
        : BriefcaseIcon;
  return (
    <span className="relative mx-auto inline-flex h-12 w-12 items-center justify-center">
      <span
        aria-hidden="true"
        className="absolute right-0.5 bottom-0.5 h-8 w-8 rounded-[2px] bg-accent/25 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:bg-accent/40"
      />
      <Icon className="relative h-8 w-8 text-text-primary transition-colors duration-200 group-hover:text-dark" />
    </span>
  );
}

function renderTrustIcon(name: (typeof TRUST_PILLARS)[number]["icon"]) {
  const cls = "h-5 w-5 text-accent";
  switch (name) {
    case "message":
      return <MessageIcon className={cls} />;
    case "pin":
      return <MapPinIcon className={cls} />;
    case "shield":
      return <ShieldCheckIcon className={cls} />;
    case "key":
      return <KeyRoundIcon className={cls} />;
  }
}

export function HomePage({
  properties,
  reviews,
}: {
  properties: Property[];
  reviews: Review[];
}) {
  useDocumentMeta(SITE_CONFIG.seo.defaultTitle, SITE_CONFIG.seo.defaultDescription);
  const { navigate } = useRouter();

  const [regiao, setRegiao] = useState<PropertyRegion | "">("");
  const [tipo, setTipo] = useState<PropertyType | "">("");
  const [quartos, setQuartos] = useState("");
  const [busca, setBusca] = useState("");
  const [activePurpose, setActivePurpose] = useState<PropertyPurpose | "">("");
  const [activeRegionIndex, setActiveRegionIndex] = useState(0);

  const published = useMemo(
    () => properties.filter((item) => item.status === "publicado"),
    [properties],
  );

  const showcased = useMemo(() => {
    const featuredFirst = [...published].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    if (!activePurpose) return featuredFirst.slice(0, 4);
    return featuredFirst.filter((item) => item.purpose === activePurpose).slice(0, 4);
  }, [published, activePurpose]);

  const leadProperty = showcased[0] ?? null;
  const secondaryFeatured = showcased.slice(1);
  const hasDemoItems = showcased.some((item) => item.isDemo);

  const publishedReviews = useMemo(
    () =>
      reviews
        .filter((item) => item.status === "publicado")
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return b.date.localeCompare(a.date);
        }),
    [reviews],
  );
  const highlightedReviews = publishedReviews.slice(0, 6);
  const reviewStats = useMemo(() => computeReviewStats(publishedReviews), [publishedReviews]);
  const hasReviews = publishedReviews.length > 0;

  const propertyById = useMemo(() => {
    const map = new Map<string, Property>();
    for (const item of published) map.set(item.id, item);
    return map;
  }, [published]);

  const reviewSummaryByProperty = useMemo(() => {
    const grouped = new Map<string, Review[]>();
    for (const review of publishedReviews) {
      if (!review.propertyId) continue;
      const list = grouped.get(review.propertyId) ?? [];
      list.push(review);
      grouped.set(review.propertyId, list);
    }
    const result = new Map<string, { count: number; average: number }>();
    for (const [key, list] of grouped.entries()) {
      result.set(key, computeReviewStats(list));
    }
    return result;
  }, [publishedReviews]);

  function handleQuickSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(buildCatalogPath({ regiao, tipo, quartos, busca }));
  }

  return (
    <>
      {/* 1. Abertura executiva em tela cheia (cabeçalho transparente sobreposto) */}
      <section
        id="inicio"
        aria-labelledby="titulo-inicio"
        className="hero-stage relative flex w-full overflow-hidden bg-dark text-white"
      >
        <HeroBackdrop
          src={STOCK_IMAGES.recifeAbertura}
          alt="Vista aérea ilustrativa da orla e do rio do Recife ao entardecer com prédios iluminados."
          className="object-[42%_48%] md:object-[38%_48%]"
        />
        <div aria-hidden="true" className="hero-overlay-exec absolute inset-0" />
        {/* Brilho dourado suave atrás do retrato na direita */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[2%] bottom-0 h-[85%] w-[60%] bg-[radial-gradient(ellipse_at_60%_72%,rgba(200,158,82,0.22)_0%,rgba(200,158,82,0.06)_45%,rgba(200,158,82,0)_72%)] md:w-[48%]"
        />
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />

        <Container className="relative z-10 flex w-full flex-col justify-end">
          <div className="hero-grid-pad grid items-end gap-5 pt-22 md:grid-cols-12 md:gap-4 md:pt-24 lg:gap-6 lg:pt-28">
            {/* Coluna de texto e ações */}
            <div className="hero-copy-col min-w-0 md:col-span-7 md:self-center md:pb-8 lg:col-span-7 lg:pb-12">
              <h1
                id="titulo-inicio"
                className="hero-title font-display text-[clamp(1.7rem,7.6vw,2.5rem)] leading-[1.08] tracking-[-0.02em] break-words text-white sm:text-[2.6rem] md:text-[2.1rem] lg:text-[2.7rem] xl:text-[3.2rem]"
              >
                <MaskLine delay={0.04} className="md:whitespace-nowrap">
                  <strong className="font-bold">Imóveis</strong>{" "}
                  <span className="font-semibold text-accent-bright">Selecionados.</span>
                </MaskLine>
                <MaskLine delay={0.14} className="md:whitespace-nowrap">
                  <span className="font-light text-white/95">Em Recife e</span>{" "}
                  <strong className="font-bold">Litoral Sul.</strong>
                </MaskLine>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: EASE_EXPO }}
                className="hero-subtitle mt-3.5 max-w-xl text-pretty text-[0.9375rem] leading-[1.6] font-light text-white/85 sm:text-[1.02rem] lg:mt-4 lg:text-[1.0625rem]"
              >
                Atendimento direto com {SITE_CONFIG.brand.name} para morar, investir ou escolher
                sua sala comercial em Pernambuco.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.32, ease: EASE_EXPO }}
                className="hero-actions mt-5 flex flex-col gap-2.5 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center md:flex-nowrap lg:mt-7 lg:gap-3"
              >
                <a
                  href={whatsappUrlAbout("Quero receber plantas e valores atualizados.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full whitespace-nowrap min-[420px]:w-auto md:px-4 md:text-[0.8125rem] lg:px-6 lg:text-[0.875rem]"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                  Receber plantas e valores
                </a>

                <Link
                  to="/imoveis"
                  className="btn-charcoal w-full whitespace-nowrap min-[420px]:w-auto md:px-4 md:text-[0.8125rem] lg:px-6 lg:text-[0.875rem]"
                >
                  Ver imóveis
                </Link>
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.42 }}
                className="mt-4 hidden text-[0.72rem] text-text-on-dark-muted/80 md:block lg:mt-5"
              >
                Foco em empreendimentos Moura Dubeux no Nordeste · Atuação independente
              </motion.p>
            </div>

            {/* Coluna do retrato real recortado de Allan Sales apoiado na base */}
            <div className="flex justify-center md:col-span-5 md:justify-end lg:col-span-5">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: EASE_EXPO }}
                className="hero-portrait-wrap relative w-full max-w-[265px] sm:max-w-[320px] md:max-w-[340px] lg:max-w-[430px] xl:max-w-[465px]"
              >
                <img
                  src={BROKER_CUTOUT}
                  alt="Allan Sales, corretor de imóveis em Recife e litoral sul de Pernambuco."
                  width={560}
                  height={560}
                  fetchPriority="high"
                  decoding="async"
                  className="portrait-cutout-mask block w-full select-none object-contain object-bottom"
                />
              </motion.div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Faixa clara de assinatura, 3 pilares e busca rápida (referência direta) */}
      <section
        id="atuacao"
        aria-labelledby="titulo-atuacao"
        className="facet-light border-b border-border text-text-primary"
      >
        <Container className="py-9 sm:py-11 lg:py-12">
          {/* Assinatura principal + indicador do perfil (a confirmar) */}
          <div className="flex flex-col justify-between gap-5 pb-7 md:flex-row md:items-end md:pb-8">
            <Reveal>
              <h2
                id="titulo-atuacao"
                className="font-display text-[clamp(1.65rem,6.5vw,2.25rem)] leading-[1.08] font-bold tracking-[-0.015em] text-text-primary"
              >
                {SITE_CONFIG.brand.name}
              </h2>
              <p className="mt-1.5 text-[0.9375rem] font-semibold text-accent-ink sm:text-[1rem]">
                {SITE_CONFIG.brand.role} · {SITE_CONFIG.brand.regionShort}
              </p>
            </Reveal>

            <Reveal delay={0.06} className="border-l-2 border-accent pl-4 md:text-right md:border-r-2 md:border-l-0 md:pr-4 md:pl-0">
              <p className="font-display text-[1.45rem] leading-none font-bold tracking-[-0.01em] text-text-primary tabular-nums sm:text-[1.75rem]">
                +R$ <AnimatedCounter to={40} /> milhões
              </p>
              <p className="mt-1 text-[0.8125rem] font-semibold text-text-primary/85">
                em vendas em 2025*
              </p>
              <p className="mt-0.5 text-[0.7rem] text-text-muted">
                *Dado do perfil · confirmar antes de publicar
              </p>
            </Reveal>
          </div>

          {/* 3 pilares de atuação com divisórias verticais finas */}
          <div className="grid grid-cols-1 divide-y divide-border border-y border-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {SERVICE_PILLARS.map((pillar) => (
              <Link
                key={pillar.id}
                to={pillar.to}
                className="group flex flex-col items-center px-5 py-6 text-center transition-colors duration-200 hover:bg-white/75 sm:py-7"
              >
                <PillarDuotoneIcon name={pillar.icon} />
                <h3 className="mt-3.5 font-display text-[1.0625rem] font-bold text-text-primary transition-colors duration-200 group-hover:text-accent-ink">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-[0.8125rem] text-text-muted">{pillar.subtitle}</p>
              </Link>
            ))}
          </div>

          {/* Barra de busca rápida */}
          <form
            onSubmit={handleQuickSearch}
            aria-label="Busca rápida de imóveis"
            className="mt-7 rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12 xl:items-end xl:gap-3.5">
              <div className="min-w-0 xl:col-span-3">
                <label
                  htmlFor="busca-home-texto"
                  className="caption-label block text-[0.6875rem] text-accent-ink"
                >
                  Palavra-chave
                </label>
                <input
                  id="busca-home-texto"
                  type="text"
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                  placeholder="Ex.: orla, lançamento, sala"
                  className="field field-compact mt-1.5"
                />
              </div>

              <div className="min-w-0 xl:col-span-3">
                <label
                  htmlFor="busca-home-regiao"
                  className="caption-label block text-[0.6875rem] text-accent-ink"
                >
                  Região
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="busca-home-regiao"
                    value={regiao}
                    onChange={(event) => setRegiao(event.target.value as PropertyRegion | "")}
                    className="field field-compact appearance-none pr-9"
                  >
                    <option value="">Todas as regiões</option>
                    {(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => (
                      <option key={key} value={key}>
                        {REGION_LABELS[key]}
                      </option>
                    ))}
                  </select>
                  <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
                </div>
              </div>

              <div className="min-w-0 xl:col-span-2">
                <label
                  htmlFor="busca-home-tipo"
                  className="caption-label block text-[0.6875rem] text-accent-ink"
                >
                  Tipo
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="busca-home-tipo"
                    value={tipo}
                    onChange={(event) => setTipo(event.target.value as PropertyType | "")}
                    className="field field-compact appearance-none pr-9"
                  >
                    <option value="">Todos os tipos</option>
                    {(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => (
                      <option key={key} value={key}>
                        {TYPE_LABELS[key]}
                      </option>
                    ))}
                  </select>
                  <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
                </div>
              </div>

              <div className="min-w-0 xl:col-span-2">
                <label
                  htmlFor="busca-home-quartos"
                  className="caption-label block text-[0.6875rem] text-accent-ink"
                >
                  Quartos
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="busca-home-quartos"
                    value={quartos}
                    onChange={(event) => setQuartos(event.target.value)}
                    className="field field-compact appearance-none pr-9"
                  >
                    <option value="">Qualquer</option>
                    {BEDROOM_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
                </div>
              </div>

              <div className="min-w-0 sm:col-span-2 xl:col-span-2">
                <button
                  type="submit"
                  className="btn-primary min-h-[44px] w-full px-4 text-[0.875rem] whitespace-nowrap sm:min-h-[42px]"
                >
                  <SearchIcon className="h-4 w-4 shrink-0" />
                  Buscar imóveis
                </button>
              </div>
            </div>
          </form>

          <p className="mt-2.5 text-[0.72rem] text-text-muted">
            Fundo da abertura: imagem aérea ilustrativa da orla do Recife ao entardecer.
          </p>
        </Container>
      </section>

      {/* 3. Imóveis em Destaque — faixa escura obsidiana (referência direta) */}
      <section
        id="destaques"
        aria-labelledby="titulo-destaques"
        className="stone-dark relative overflow-hidden py-14 text-white sm:py-18 lg:py-22"
      >
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />

        <Container className="relative">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <h2
                id="titulo-destaques"
                className="font-display text-[clamp(1.65rem,6.5vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.015em] text-white sm:text-[2.4rem]"
              >
                Imóveis em Destaque
              </h2>
              <p className="mt-2 text-[0.9375rem] font-light text-text-on-dark-muted sm:text-[1rem]">
                Explore nossa seleção de modelos demonstrativos em Recife e no litoral sul.
              </p>
            </Reveal>

            {/* Filtros rápidos por objetivo */}
            <div
              role="tablist"
              aria-label="Filtrar destaques por objetivo"
              className="no-scrollbar -mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            >
              {PURPOSE_TABS.map((item) => {
                const active = activePurpose === item.value;
                const count = item.value
                  ? published.filter((p) => p.purpose === item.value).length
                  : published.length;
                return (
                  <button
                    key={item.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActivePurpose(item.value)}
                    className={cn(
                      "relative z-0 inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border px-3.5 py-1.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors duration-200",
                      active
                        ? "border-accent bg-accent font-semibold text-dark"
                        : "border-white/15 bg-dark-surface text-white/80 hover:border-white/35 hover:text-white",
                    )}
                  >
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "text-[0.6875rem] tabular-nums",
                        active ? "text-dark/80" : "text-text-on-dark-muted",
                      )}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {hasDemoItems && (
            <Reveal delay={0.04} className="mt-6">
              <DemoNotice compact tone="dark" />
            </Reveal>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePurpose || "todos"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_EXPO }}
              className="mt-7"
            >
              {leadProperty ? (
                <div className="space-y-6">
                  <PropertyCard
                    property={leadProperty}
                    reviewSummary={reviewSummaryByProperty.get(leadProperty.id)}
                    featuredLead
                    onDark
                  />

                  {secondaryFeatured.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                      {secondaryFeatured.map((property) => (
                        <div key={property.id} className="min-w-0">
                          <PropertyCard
                            property={property}
                            reviewSummary={reviewSummaryByProperty.get(property.id)}
                            onDark
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-4 text-center">
                    <Link
                      to={
                        activePurpose ? buildCatalogPath({ finalidade: activePurpose }) : "/imoveis"
                      }
                      className="btn-charcoal min-w-[220px] px-7 py-3"
                    >
                      {activePurpose
                        ? `Ver opções de ${PURPOSE_LABELS[activePurpose].toLowerCase()}`
                        : `Ver todos os ${published.length} imóveis`}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-[4px] border border-white/12 bg-dark-surface p-8 text-center">
                  <p className="text-[0.95rem] text-text-on-dark-muted">
                    Nenhum empreendimento publicado para esse filtro no momento. Fale com Allan
                    Sales pelo WhatsApp para receber as opções disponíveis.
                  </p>
                  {activePurpose && (
                    <button
                      type="button"
                      onClick={() => setActivePurpose("")}
                      className="btn-charcoal btn-sm mt-4"
                    >
                      Mostrar todos os destaques
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Container>
      </section>

      {/* 4. Regiões atendidas — faixa clara alternada */}
      <section
        id="regioes"
        aria-labelledby="titulo-regioes"
        className="facet-light border-b border-border py-14 text-text-primary sm:py-18 lg:py-22"
      >
        <Container>
          <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow>Regiões atendidas</Eyebrow>
              <h2
                id="titulo-regioes"
                className="mt-2.5 font-display text-[clamp(1.6rem,6vw,2.15rem)] leading-[1.12] font-bold tracking-[-0.015em] text-text-primary sm:text-[2.25rem]"
              >
                Do Recife ao litoral sul de Pernambuco
              </h2>
            </div>

            <a
              href={whatsappUrlAbout("Quero confirmar se você atende no meu bairro ou praia.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 self-start text-[0.875rem] font-semibold text-text-primary underline decoration-accent underline-offset-[6px] transition-colors duration-200 hover:text-accent-ink sm:self-auto"
            >
              Consultar outro bairro ou cidade
              <ArrowRightIcon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
          </Reveal>

          {/* Vitrine expansível (computador) */}
          <div className="mt-8 hidden h-[410px] gap-4 lg:flex">
            {REGION_CARDS.map((region, index) => {
              const count = published.filter((item) => item.region === region.id).length;
              const expanded = activeRegionIndex === index;
              return (
                <Link
                  key={region.id}
                  to={buildCatalogPath({ regiao: region.id })}
                  onMouseEnter={() => setActiveRegionIndex(index)}
                  onFocus={() => setActiveRegionIndex(index)}
                  className={cn(
                    "group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[4px] border border-border bg-dark p-6 shadow-[var(--shadow-card)] transition-[flex-grow,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:shadow-[var(--shadow-card-hover)]",
                    expanded ? "flex-[1.65]" : "flex-[0.85]",
                  )}
                >
                  <img
                    src={region.image}
                    alt={region.imageAlt}
                    width={840}
                    height={630}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "photo-warm absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out",
                      expanded ? "scale-[1.03]" : "scale-100 brightness-85",
                    )}
                  />
                  <div aria-hidden="true" className="overlay-photo absolute inset-0" />

                  <div className="relative flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] bg-dark/80 font-display text-[0.8125rem] font-semibold text-accent tabular-nums backdrop-blur-sm">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="caption-label rounded-[2px] bg-dark/85 px-2.5 py-1 text-[0.625rem] text-white tabular-nums backdrop-blur-sm">
                      {pluralize(count, "modelo", "modelos")}
                    </span>
                  </div>

                  <div className="relative">
                    <p className="caption-label text-[0.6875rem] text-accent">{region.subtitle}</p>
                    <h3 className="mt-1 font-display text-[1.45rem] leading-[1.16] font-bold text-white">
                      {region.title}
                    </h3>
                    <div
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-400 ease-out",
                        expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="mt-2 max-w-md text-[0.9rem] leading-[1.58] text-text-on-dark-muted">
                          {region.description}
                        </p>
                      </div>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-[2px] border border-white/25 bg-dark/65 px-3.5 py-2 text-[0.8125rem] font-semibold text-white backdrop-blur-sm transition-colors duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-dark">
                      Explorar região
                      <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Cartões responsivos (celular e tablet) */}
          <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:hidden" stagger={0.07}>
            {REGION_CARDS.map((region) => {
              const count = published.filter((item) => item.region === region.id).length;
              return (
                <StaggerItem key={region.id}>
                  <Link
                    to={buildCatalogPath({ regiao: region.id })}
                    className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-border bg-surface shadow-[var(--shadow-card)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-card-hover)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-dark">
                      <img
                        src={region.image}
                        alt={region.imageAlt}
                        width={840}
                        height={630}
                        loading="lazy"
                        decoding="async"
                        className="photo-warm h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="caption-label absolute top-3 right-3 rounded-[2px] bg-dark/85 px-2.5 py-1 text-[0.625rem] text-white tabular-nums backdrop-blur-sm">
                        {pluralize(count, "modelo", "modelos")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="caption-label text-[0.6875rem] text-accent-ink">
                        {region.subtitle}
                      </p>
                      <h3 className="mt-1 font-display text-[1.125rem] leading-[1.3] font-bold text-text-primary transition-colors duration-200 group-hover:text-accent-ink">
                        {region.title}
                      </h3>
                      <p className="mt-1.5 text-[0.875rem] leading-[1.6] text-text-muted">
                        {region.description}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.8125rem] font-semibold text-text-primary">
                        Ver opções na região
                        <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>

          <p className="mt-4 text-[0.75rem] leading-relaxed text-text-muted">
            Fotos ilustrativas das regiões. A lista exata de bairros e praias atendidos
            presencialmente é confirmada com Allan Sales no atendimento.
          </p>
        </Container>
      </section>

      {/* 5. Sobre Allan Sales + Como Funciona — faixa escura */}
      <section
        id="sobre"
        aria-labelledby="titulo-sobre"
        className="stone-dark relative overflow-hidden py-14 text-white sm:py-18 lg:py-24"
      >
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />

        <Container className="relative">
          <div className="grid gap-10 md:grid-cols-12 md:items-center lg:gap-14">
            <Reveal className="md:col-span-5 lg:col-span-5">
              <figure className="mx-auto max-w-[440px] md:mx-0">
                <div className="relative overflow-hidden rounded-[4px] border border-white/15 bg-dark-surface p-2.5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.85)]">
                  <div className="overflow-hidden rounded-[2px] bg-[#a4a8ac]">
                    <img
                      src={BROKER_PHOTO}
                      alt="Retrato de Allan Sales, corretor de imóveis, vestindo paletó escuro e camisa clara."
                      width={483}
                      height={483}
                      loading="lazy"
                      decoding="async"
                      className="photo-warm aspect-square w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-2 px-3 pt-4 pb-2">
                    <div>
                      <p className="font-display text-[1.3rem] leading-tight font-bold text-white">
                        {SITE_CONFIG.brand.name}
                      </p>
                      <p className="mt-0.5 text-[0.75rem] font-semibold text-accent">
                        {SITE_CONFIG.brand.role}
                      </p>
                    </div>
                    <p className="text-[0.72rem] text-text-on-dark-muted">
                      {SITE_CONFIG.brand.regionShort}
                    </p>
                  </div>
                </div>
                <figcaption className="mt-2.5 text-center text-[0.72rem] leading-relaxed text-text-on-dark-muted/80 md:text-left">
                  Foto de perfil de Allan Sales. Substituir por retrato de meio corpo em alta
                  resolução quando disponível.
                </figcaption>
              </figure>
            </Reveal>

            <Reveal className="md:col-span-7 lg:col-span-7" delay={0.08}>
              <Eyebrow tone="dark">Sobre o corretor</Eyebrow>
              <h2
                id="titulo-sobre"
                className="mt-2.5 font-display text-[clamp(1.65rem,6vw,2.2rem)] leading-[1.12] font-bold tracking-[-0.015em] text-white sm:text-[2.35rem]"
              >
                Atendimento próximo,{" "}
                <span className="font-light text-accent-bright">direto no WhatsApp</span>
              </h2>

              <div className="mt-4 space-y-3.5 text-[0.95rem] leading-[1.7] font-light text-text-on-dark-muted sm:text-[1.02rem]">
                <p>
                  Sou {SITE_CONFIG.brand.name}, corretor de imóveis em{" "}
                  {SITE_CONFIG.brand.regionFull}, com foco em empreendimentos Moura Dubeux no
                  Nordeste. Meu trabalho começa ouvindo a sua rotina, o seu objetivo e o que não
                  pode faltar no próximo endereço.
                </p>
                <p>
                  Se alguma informação depender de confirmação da construtora ou do proprietário,
                  busco a resposta oficial antes de avançarmos.
                </p>
              </div>

              <blockquote className="mt-6 border-l-2 border-accent pl-4 font-display text-[1.1rem] leading-[1.45] font-medium text-white sm:text-[1.2rem]">
                “Se uma opção não fizer sentido para o seu momento, eu digo com franqueza.”
              </blockquote>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[4px] border border-white/12 bg-dark-surface p-4">
                  <p className="caption-label text-[0.625rem] text-accent">
                    Dado do perfil · a confirmar
                  </p>
                  <p className="mt-1.5 font-display text-[1.35rem] leading-tight font-bold text-white tabular-nums">
                    +R$ 40 milhões
                  </p>
                  <p className="mt-0.5 text-[0.78rem] text-text-on-dark-muted">
                    em vendas em 2025 (confirmar antes de publicar)
                  </p>
                </div>

                <div className="rounded-[4px] border border-white/12 bg-dark-surface p-4">
                  <p className="caption-label text-[0.625rem] text-accent">
                    Registro e atuação
                  </p>
                  <p className="mt-1.5 text-[0.84rem] font-semibold text-white">
                    {SITE_CONFIG.credentials.creci.publicFallback}
                  </p>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-text-on-dark-muted">
                    {SITE_CONFIG.brand.independenceNotice}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full sm:w-auto"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                  Conversar com Allan
                </a>
                <a
                  href={SITE_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-charcoal w-full sm:w-auto"
                >
                  <InstagramIcon className="h-[18px] w-[18px] shrink-0" />
                  {SITE_CONFIG.contact.instagramHandle}
                </a>
              </div>
            </Reveal>
          </div>

          {/* 3 passos + 4 pilares de confiança */}
          <div id="como-funciona" className="mt-16 border-t border-white/10 pt-14 lg:mt-20">
            <Reveal className="max-w-2xl">
              <Eyebrow tone="dark">Como funciona</Eyebrow>
              <h2 className="mt-2.5 font-display text-[clamp(1.5rem,5.5vw,2rem)] leading-[1.15] font-bold tracking-[-0.015em] text-white">
                Três passos, do primeiro contato à visita
              </h2>
            </Reveal>

            <Stagger className="mt-8 grid gap-5 md:grid-cols-3 md:gap-6" stagger={0.07}>
              {STEPS.map((step, index) => (
                <StaggerItem key={step.number}>
                  <div className="flex h-full flex-col">
                    <div className="mb-4 flex items-center">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-accent bg-accent/15 font-display text-[0.875rem] font-bold text-accent tabular-nums">
                        {step.number}
                      </span>
                      {index < STEPS.length - 1 ? (
                        <div className="ml-3 flex-1 md:mr-[calc(-1.5rem+0.5rem)] md:ml-3">
                          <RevealRule className="bg-accent/45" delay={0.1 + index * 0.14} />
                        </div>
                      ) : (
                        <div className="ml-3 flex-1 md:hidden">
                          <RevealRule className="bg-accent/30" delay={0.32} />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col rounded-[4px] border border-white/10 bg-dark-surface p-5">
                      <h3 className="font-display text-[1.0625rem] font-bold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-[0.875rem] leading-[1.62] font-light text-text-on-dark-muted">
                        {step.text}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3 rounded-[4px] border border-white/10 bg-white/[0.03] p-4"
                >
                  <span className="mt-0.5 shrink-0">{renderTrustIcon(pillar.icon)}</span>
                  <div className="min-w-0">
                    <h3 className="text-[0.875rem] font-semibold text-white">{pillar.title}</h3>
                    <p className="mt-1 text-[0.78rem] leading-relaxed text-text-on-dark-muted">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* 6. Avaliações de clientes (exibida somente quando há avaliações publicadas no /admin) */}
      {hasReviews && (
        <section
          id="avaliacoes"
          aria-labelledby="titulo-avaliacoes"
          className="facet-light border-b border-border py-14 text-text-primary sm:py-18 lg:py-22"
        >
          <Container>
            <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <Eyebrow>Avaliações</Eyebrow>
                <h2
                  id="titulo-avaliacoes"
                  className="mt-2.5 font-display text-[1.75rem] leading-[1.12] font-bold tracking-[-0.015em] text-text-primary sm:text-[2.25rem]"
                >
                  O que diz quem já atendemos.
                </h2>
              </div>

              <div className="inline-flex items-center gap-3 self-start rounded-[4px] border border-border bg-surface px-4 py-3 shadow-[var(--shadow-card)] sm:self-auto">
                <span className="font-display text-[1.85rem] leading-none font-bold text-text-primary tabular-nums">
                  {formatRating(reviewStats.average)}
                </span>
                <div className="leading-tight">
                  <StarRating rating={reviewStats.average} size="xs" />
                  <p className="mt-1 text-[0.75rem] text-text-muted tabular-nums">
                    {pluralize(reviewStats.count, "avaliação", "avaliações")}
                  </p>
                </div>
              </div>
            </Reveal>

            <Stagger className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
              {highlightedReviews.map((review) => {
                const linked = review.propertyId ? propertyById.get(review.propertyId) : null;
                return (
                  <StaggerItem key={review.id}>
                    <article className="flex h-full flex-col justify-between rounded-[4px] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <StarRating rating={review.rating} size="sm" />
                          {review.isDemo && (
                            <span className="caption-label rounded-[2px] bg-surface-elevated px-2 py-0.5 text-[0.6rem] text-accent-ink">
                              Demonstração
                            </span>
                          )}
                        </div>
                        <p className="mt-4 text-[0.9375rem] leading-[1.65] text-text-primary">
                          “{review.comment}”
                        </p>
                      </div>

                      <div className="mt-5 border-t border-border pt-4">
                        <p className="text-[0.9rem] font-bold text-text-primary">
                          {review.authorName}
                        </p>
                        <p className="mt-0.5 text-[0.75rem] text-text-muted">
                          {[review.authorRole, review.source, formatDateBR(review.date)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        {linked && (
                          <Link
                            to={buildPropertyPath(linked.slug)}
                            className="mt-2 inline-flex items-center gap-1 text-[0.75rem] font-semibold text-accent-ink underline underline-offset-4 hover:text-text-primary"
                          >
                            {linked.title}
                          </Link>
                        )}
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </Container>
        </section>
      )}

      {/* 7. Dúvidas frequentes — faixa clara */}
      <section
        id="duvidas"
        aria-labelledby="titulo-duvidas"
        className="border-b border-border bg-background py-14 text-text-primary sm:py-18 lg:py-22"
      >
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:sticky lg:top-24 lg:col-span-5">
            <Eyebrow>Dúvidas frequentes</Eyebrow>
            <h2
              id="titulo-duvidas"
              className="mt-2.5 font-display text-[clamp(1.6rem,6vw,2.15rem)] leading-[1.12] font-bold tracking-[-0.015em] text-text-primary sm:text-[2.25rem]"
            >
              Perguntas comuns antes de começar
            </h2>
            <p className="mt-3 max-w-md text-[0.95rem] leading-[1.65] text-text-muted">
              Se a sua dúvida não estiver na lista, envie uma mensagem diretamente pelo WhatsApp.
            </p>
            <a
              href={whatsappUrlAbout("Tenho uma dúvida antes de começar.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary btn-sm mt-6"
            >
              Fazer uma pergunta
              <ArrowRightIcon className="h-4 w-4 shrink-0" />
            </a>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.06}>
            <div className="divide-y divide-border border-y border-border">
              {FAQS.map((faq, index) => (
                <AccordionItem
                  key={faq.question}
                  index={index}
                  question={faq.question}
                  answer={faq.answer}
                  defaultOpen={index === 0}
                />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 8. Contato — faixa escura executiva com formulário claro */}
      <section
        id="contato"
        aria-labelledby="titulo-contato"
        className="stone-dark relative overflow-hidden py-14 text-white sm:py-18 lg:py-22"
      >
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />

        <Container className="relative grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:col-span-5">
            <Eyebrow tone="dark">Contato</Eyebrow>
            <h2
              id="titulo-contato"
              className="mt-2.5 font-display text-[clamp(1.65rem,6vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.015em] text-white sm:text-[2.35rem]"
            >
              O próximo passo é{" "}
              <span className="font-light text-accent-bright">uma conversa.</span>
            </h2>

            <p className="mt-3 max-w-md text-[0.95rem] leading-[1.65] font-light text-text-on-dark-muted">
              Preencha o formulário ou chame diretamente pelo WhatsApp.{" "}
              {SITE_CONFIG.brand.shortName} envia plantas, valores e opções reais conforme o que
              você busca.
            </p>

            <div className="mt-6 flex items-center gap-3.5 rounded-[4px] border border-white/12 bg-dark-surface p-4">
              <BrokerAvatar size="lg" alt="" />
              <div className="min-w-0 leading-tight">
                <p className="caption-label text-[0.625rem] text-accent">Quem responde</p>
                <p className="mt-1 truncate font-display text-[1.0625rem] font-bold text-white">
                  {SITE_CONFIG.brand.name}
                </p>
                <p className="mt-0.5 truncate text-[0.8125rem] text-text-on-dark-muted">
                  {SITE_CONFIG.brand.role} · {SITE_CONFIG.brand.regionShort}
                </p>
              </div>
            </div>

            <dl className="mt-7 space-y-4 border-t border-white/10 pt-6">
              <div>
                <dt className="caption-label text-[0.6875rem] text-accent">WhatsApp</dt>
                <dd className="mt-1">
                  <a
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[1rem] font-semibold text-white underline decoration-accent/75 underline-offset-[5px] tabular-nums transition-colors hover:text-accent"
                  >
                    <PhoneIcon className="h-4 w-4 text-accent" />
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="caption-label text-[0.6875rem] text-accent">Instagram</dt>
                <dd className="mt-1">
                  <a
                    href={SITE_CONFIG.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[0.9375rem] text-text-on-dark-muted underline-offset-4 transition-colors hover:text-white hover:underline"
                  >
                    <InstagramIcon className="h-4 w-4 text-accent" />
                    {SITE_CONFIG.contact.instagramHandle}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="caption-label text-[0.6875rem] text-accent">Região de atuação</dt>
                <dd className="mt-1 text-[0.9375rem] text-text-on-dark-muted">
                  {SITE_CONFIG.brand.regionFull}
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <ContactForm />
          </Reveal>
        </Container>
      </section>
    </>
  );
}

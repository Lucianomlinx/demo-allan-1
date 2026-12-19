import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DemoNotice } from "@/components/DemoNotice";
import {
  ArrowDownIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  SearchIcon,
  SlidersIcon,
  WhatsAppIcon,
} from "@/components/Icons";
import { EASE_EXPO, Reveal } from "@/components/Motion";
import { PropertyCard } from "@/components/PropertyCard";
import { Container, Eyebrow } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  computeReviewStats,
  countActiveFilters,
  filterAndSortProperties,
  pluralize,
} from "@/lib/format";
import {
  buildCatalogPath,
  getShareableUrl,
  Link,
  parseCatalogFilters,
  useRouter,
} from "@/lib/router";
import { whatsappUrlAbout } from "@/lib/whatsapp";
import {
  BEDROOM_OPTIONS,
  CATEGORY_LABELS,
  EMPTY_FILTERS,
  PRICE_RANGE_OPTIONS,
  PURPOSE_LABELS,
  REGION_LABELS,
  SORT_OPTIONS,
  TYPE_LABELS,
  type Property,
  type PropertyCategory,
  type PropertyFilters,
  type PropertyPurpose,
  type PropertyRegion,
  type PropertySort,
  type PropertyType,
} from "@/types/property";
import type { Review } from "@/types/review";

export function CatalogPage({
  properties,
  reviews,
}: {
  properties: Property[];
  reviews: Review[];
}) {
  useDocumentMeta(
    `Empreendimentos | ${SITE_CONFIG.brand.name}`,
    `Explore empreendimentos e imóveis em ${SITE_CONFIG.brand.regionFull}. Filtre por região, tipo, finalidade, faixa de valor e quartos.`,
  );

  const { location, navigate } = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const filters = useMemo(() => parseCatalogFilters(location.search), [location.search]);
  const results = useMemo(() => filterAndSortProperties(properties, filters), [properties, filters]);
  const activeCount = countActiveFilters(filters);
  const hasDemo = results.some((item) => item.isDemo);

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

  function updateFilters(patch: Partial<PropertyFilters>) {
    const next: PropertyFilters = { ...filters, ...patch };
    navigate(buildCatalogPath(next), { replace: true });
  }

  function clearFilters() {
    navigate("/imoveis", { replace: true });
  }

  async function handleCopySearch() {
    const url = getShareableUrl(buildCatalogPath(filters));
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  const activeChips: { key: keyof PropertyFilters; label: string }[] = [];
  if (filters.busca.trim()) activeChips.push({ key: "busca", label: `Busca: "${filters.busca}"` });
  if (filters.regiao) activeChips.push({ key: "regiao", label: REGION_LABELS[filters.regiao] });
  if (filters.tipo) activeChips.push({ key: "tipo", label: TYPE_LABELS[filters.tipo] });
  if (filters.finalidade) {
    activeChips.push({ key: "finalidade", label: PURPOSE_LABELS[filters.finalidade] });
  }
  if (filters.categoria) {
    activeChips.push({ key: "categoria", label: CATEGORY_LABELS[filters.categoria] });
  }
  if (filters.faixa) {
    const found = PRICE_RANGE_OPTIONS.find((item) => item.value === filters.faixa);
    if (found) activeChips.push({ key: "faixa", label: found.label });
  }
  if (filters.quartos) activeChips.push({ key: "quartos", label: `${filters.quartos}+ quartos` });

  const searchSummary =
    activeChips.length > 0
      ? `Fiz uma busca no catálogo com: ${activeChips.map((chip) => chip.label).join(", ")}. Quero saber o que está disponível de verdade.`
      : "Quero receber os imóveis reais disponíveis no momento.";

  return (
    <>
      <section className="stone-dark relative overflow-hidden border-b border-white/10 py-10 text-white sm:py-14">
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />
        <Container className="relative">
          <nav aria-label="Caminho da página" className="text-[0.8125rem] text-text-on-dark-muted">
            <Link to="/" className="hover:text-accent hover:underline">
              Início
            </Link>
            <span aria-hidden="true" className="mx-2 text-accent">
              /
            </span>
            <span className="font-semibold text-white">Imóveis</span>
          </nav>

          <Reveal className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow tone="dark">Catálogo · Recife e Litoral Sul</Eyebrow>
              <h1 className="mt-2.5 font-display text-[clamp(1.75rem,7.2vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.015em] break-words text-white">
                Catálogo de imóveis
              </h1>
              <p className="mt-2.5 max-w-2xl text-[0.9375rem] leading-[1.6] font-light text-text-on-dark-muted sm:text-[1rem]">
                Combine região, tipo, finalidade, faixa de valor e quartos. Os filtros ficam salvos
                no endereço da página para facilitar o compartilhamento.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopySearch}
              className="btn-charcoal btn-sm w-full self-start sm:w-auto lg:self-auto"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-4 w-4 shrink-0 text-accent" />
                  Endereço da busca copiado
                </>
              ) : (
                <>
                  <CopyIcon className="h-4 w-4 shrink-0" />
                  Copiar endereço desta busca
                </>
              )}
            </button>
          </Reveal>
        </Container>
      </section>

      <section className="bg-background py-8 sm:py-12 lg:py-14">
        <Container>
          {(hasDemo || results.length === 0) && (
            <div className="mb-6">
              <DemoNotice />
            </div>
          )}

          {/* Atalhos rápidos por objetivo */}
          <div
            role="tablist"
            aria-label="Filtrar catálogo por objetivo"
            className="no-scrollbar -mx-4 flex flex-nowrap gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {(
              [
                { value: "", label: "Todos" },
                { value: "morar", label: "Morar" },
                { value: "investir", label: "Investir" },
                { value: "segunda-residencia", label: "Lazer" },
                { value: "comercial", label: "Sala comercial" },
              ] as { value: PropertyPurpose | ""; label: string }[]
            ).map((item) => {
              const active = filters.finalidade === item.value;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateFilters({ finalidade: item.value })}
                  className={`relative z-0 inline-flex min-h-[38px] shrink-0 cursor-pointer items-center rounded-[4px] border px-3.5 py-1.5 text-[0.8125rem] font-semibold whitespace-nowrap transition-colors duration-200 ${
                    active
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-text-primary hover:border-primary/50"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Painel de filtros */}
          <div className="mt-4 rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:mt-5 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <label htmlFor="filtro-busca" className="sr-only">
                Buscar por palavra-chave
              </label>
              <input
                id="filtro-busca"
                type="search"
                value={filters.busca}
                onChange={(event) => updateFilters({ busca: event.target.value })}
                placeholder="Buscar por nome, região, lançamento, sala..."
                className="field field-compact pl-10"
              />
            </div>

            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="painel-filtros"
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border bg-background px-3 text-[0.875rem] font-semibold text-primary transition-colors duration-200 hover:border-primary sm:min-h-[42px] sm:px-3.5 lg:hidden"
              >
                <SlidersIcon className="h-4 w-4" />
                Filtros
                {activeCount > 0 && (
                  <span className="rounded-[4px] bg-primary px-2 py-0.5 text-[0.7rem] text-white tabular-nums">
                    {activeCount}
                  </span>
                )}
              </button>

              <div className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
                <label htmlFor="filtro-ordem" className="sr-only">
                  Ordenar resultados
                </label>
                <select
                  id="filtro-ordem"
                  value={filters.ordem}
                  onChange={(event) => updateFilters({ ordem: event.target.value as PropertySort })}
                  className="field field-compact appearance-none pr-9"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted" />
              </div>
            </div>
          </div>

          <div
            id="painel-filtros"
            className={`mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-3 ${
              filtersOpen ? "grid" : "hidden"
            }`}
          >
            <FilterSelect
              id="filtro-regiao"
              label="Localização"
              value={filters.regiao}
              onChange={(value) => updateFilters({ regiao: value as PropertyRegion | "" })}
              placeholder="Todas"
              options={(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => ({
                value: key,
                label: REGION_LABELS[key],
              }))}
            />

            <FilterSelect
              id="filtro-tipo"
              label="Tipo"
              value={filters.tipo}
              onChange={(value) => updateFilters({ tipo: value as PropertyType | "" })}
              placeholder="Todos"
              options={(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => ({
                value: key,
                label: TYPE_LABELS[key],
              }))}
            />

            <FilterSelect
              id="filtro-finalidade"
              label="Finalidade"
              value={filters.finalidade}
              onChange={(value) => updateFilters({ finalidade: value as PropertyPurpose | "" })}
              placeholder="Todas"
              options={(Object.keys(PURPOSE_LABELS) as PropertyPurpose[]).map((key) => ({
                value: key,
                label: PURPOSE_LABELS[key],
              }))}
            />

            <FilterSelect
              id="filtro-categoria"
              label="Categoria"
              value={filters.categoria}
              onChange={(value) => updateFilters({ categoria: value as PropertyCategory | "" })}
              placeholder="Todas"
              options={(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((key) => ({
                value: key,
                label: CATEGORY_LABELS[key],
              }))}
            />

            <FilterSelect
              id="filtro-faixa"
              label="Faixa de valor"
              value={filters.faixa}
              onChange={(value) => updateFilters({ faixa: value })}
              placeholder="Qualquer"
              options={PRICE_RANGE_OPTIONS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
            />

            <FilterSelect
              id="filtro-quartos"
              label="Quartos"
              value={filters.quartos}
              onChange={(value) => updateFilters({ quartos: value })}
              placeholder="Qualquer"
              options={BEDROOM_OPTIONS.map((item) => ({
                value: item.value,
                label: item.label,
              }))}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[0.875rem] text-text-muted tabular-nums" aria-live="polite">
              <strong className="font-semibold text-primary">
                {pluralize(results.length, "imóvel encontrado", "imóveis encontrados")}
              </strong>
              {activeCount > 0 ? " com os filtros atuais." : " no catálogo."}
            </p>

            {(activeCount > 0 || filters.ordem !== EMPTY_FILTERS.ordem) && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer text-[0.8125rem] font-semibold text-primary underline decoration-accent underline-offset-4 transition-colors hover:text-primary-hover"
              >
                Limpar todos os filtros
              </button>
            )}
          </div>

          {activeChips.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Filtros ativos">
              {activeChips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() =>
                      updateFilters({ [chip.key]: "" } as Partial<PropertyFilters>)
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-surface px-3 py-1 text-[0.75rem] font-semibold text-primary transition-colors duration-180 hover:border-primary"
                  >
                    <span>{chip.label}</span>
                    <CloseIcon className="h-3.5 w-3.5" />
                    <span className="sr-only">Remover filtro {chip.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Grade de resultados */}
        <AnimatePresence mode="wait">
          {results.length > 0 ? (
            <motion.div
              key={results.map((item) => item.id).join(",")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_EXPO }}
              className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {results.map((property) => (
                <div key={property.id} className="min-w-0">
                  <PropertyCard
                    property={property}
                    reviewSummary={reviewSummaryByProperty.get(property.id)}
                  />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_EXPO }}
              className="mt-10 rounded-[4px] border border-border bg-surface p-8 text-center shadow-[var(--shadow-card)] sm:p-12"
            >
              <p className="font-display text-[1.75rem] leading-tight font-semibold text-primary">
                Nenhum exemplo corresponde a essa combinação.
              </p>
              <p className="mx-auto mt-3 max-w-lg text-[1rem] leading-[1.65] text-text-muted">
                Você pode limpar os filtros para ver todo o catálogo ou enviar essa exata busca
                para Allan Sales verificar opções reais disponíveis.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" onClick={clearFilters} className="btn-secondary">
                  Ver todo o catálogo
                </button>
                <a
                  href={whatsappUrlAbout(searchSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
                  Enviar essa busca no WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </Container>
      </section>
    </>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="caption-label block text-[0.6875rem] text-accent-ink"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field field-compact appearance-none pr-8"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
      </div>
    </div>
  );
}

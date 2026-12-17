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
import { countActiveFilters, filterAndSortProperties, pluralize } from "@/lib/format";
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

export function CatalogPage({ properties }: { properties: Property[] }) {
  useDocumentMeta(
    `Catálogo de Imóveis | ${SITE_CONFIG.brand.name}`,
    `Explore o catálogo de imóveis em ${SITE_CONFIG.brand.regionFull}. Filtre por região, tipo, finalidade, faixa de valor e quartos.`,
  );

  const { location, navigate } = useRouter();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const filters = useMemo(() => parseCatalogFilters(location.search), [location.search]);
  const results = useMemo(() => filterAndSortProperties(properties, filters), [properties, filters]);
  const activeCount = countActiveFilters(filters);
  const hasDemo = results.some((item) => item.isDemo);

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
    <section className="bg-cream py-10 sm:py-14 lg:py-16">
      <Container>
        <nav aria-label="Caminho da página" className="text-[0.78rem] text-muted">
          <Link to="/" className="hover:text-forest hover:underline">
            Início
          </Link>
          <span aria-hidden="true" className="mx-2 text-clay-deep">
            /
          </span>
          <span className="text-forest">Imóveis</span>
        </nav>

        <Reveal className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow number="01">Catálogo</Eyebrow>
            <h1 className="mt-3 font-display text-[2.3rem] leading-[1.02] text-forest sm:text-[3.1rem]">
              Imóveis em Recife e no <em className="italic text-clay-deep">litoral sul.</em>
            </h1>
            <p className="mt-3 max-w-2xl text-[0.95rem] leading-[1.7] text-muted">
              Combine região, tipo, finalidade, faixa de valor e quartos. Os filtros ficam salvos
              no endereço da página para facilitar o compartilhamento.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopySearch}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full border border-ink/15 bg-paper px-4 py-2.5 text-[0.8rem] font-medium text-forest transition hover:border-forest lg:self-auto"
          >
            {copied ? (
              <>
                <CheckIcon className="h-4 w-4 text-clay-deep" />
                Endereço da busca copiado
              </>
            ) : (
              <>
                <CopyIcon className="h-4 w-4" />
                Copiar endereço desta busca
              </>
            )}
          </button>
        </Reveal>

        {(hasDemo || results.length === 0) && (
          <div className="mt-6">
            <DemoNotice />
          </div>
        )}

        {/* Barra de controle móvel + painel de filtros */}
        <div className="mt-7 rounded-[1.25rem] border border-line bg-paper p-4 shadow-soft sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <label htmlFor="filtro-busca" className="sr-only">
                Buscar por palavra-chave
              </label>
              <input
                id="filtro-busca"
                type="search"
                value={filters.busca}
                onChange={(event) => updateFilters({ busca: event.target.value })}
                placeholder="Buscar por nome, região, piscina, terraço..."
                className="field field-compact pl-10"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="painel-filtros"
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink/15 bg-cream px-3.5 text-[0.84rem] font-medium text-forest transition hover:border-forest lg:hidden"
              >
                <SlidersIcon className="h-4 w-4" />
                Filtros
                {activeCount > 0 && (
                  <span className="rounded-full bg-forest px-2 py-0.5 text-[0.7rem] text-cream">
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
                <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted" />
              </div>
            </div>
          </div>

          <div
            id="painel-filtros"
            className={`mt-4 grid gap-3 border-t border-line/80 pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-3 ${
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
            <p className="text-[0.84rem] text-muted" aria-live="polite">
              <strong className="font-semibold text-forest">
                {pluralize(results.length, "imóvel encontrado", "imóveis encontrados")}
              </strong>
              {activeCount > 0 ? " com os filtros atuais." : " no catálogo."}
            </p>

            {(activeCount > 0 || filters.ordem !== EMPTY_FILTERS.ordem) && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer text-[0.82rem] font-medium text-clay-deep underline underline-offset-4 transition hover:text-forest"
              >
                Limpar todos os filtros
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {activeChips.length > 0 && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_EXPO }}
                className="flex flex-wrap gap-2 overflow-hidden pt-3"
                aria-label="Filtros ativos"
              >
                <AnimatePresence initial={false}>
                  {activeChips.map((chip) => (
                    <motion.li
                      key={chip.key}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.18, ease: EASE_EXPO }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          updateFilters({ [chip.key]: "" } as Partial<PropertyFilters>)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-forest/20 bg-cream px-3 py-1 text-[0.76rem] font-medium text-forest transition hover:border-clay hover:text-clay-deep"
                      >
                        <span>{chip.label}</span>
                        <CloseIcon className="h-3 w-3" />
                        <span className="sr-only">Remover filtro {chip.label}</span>
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* Grade de resultados */}
        <AnimatePresence mode="wait">
          {results.length > 0 ? (
            <motion.div
              key={results.map((item) => item.id).join(",")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: EASE_EXPO }}
              className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {results.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.26, delay: Math.min(index * 0.045, 0.25), ease: EASE_EXPO }}
                  className="min-w-0"
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_EXPO }}
              className="mt-10 rounded-[1.25rem] border border-line bg-paper p-8 text-center shadow-soft sm:p-12"
            >
              <p className="font-display text-[1.9rem] leading-tight text-forest">
                Nenhum exemplo corresponde a essa combinação.
              </p>
              <p className="mx-auto mt-3 max-w-lg text-[0.94rem] leading-relaxed text-muted">
                Você pode limpar os filtros para ver todo o catálogo demonstrativo ou enviar essa
                exata busca para Allan Sales verificar opções reais disponíveis.
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full border border-ink/15 px-6 py-3 text-[0.9rem] font-medium text-forest transition hover:border-forest hover:bg-cream"
                >
                  Ver todo o catálogo
                </button>
                <a
                  href={whatsappUrlAbout(searchSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cta-action px-6 py-3 text-[0.9rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Enviar essa busca no WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </section>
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
    <div>
      <label
        htmlFor={id}
        className="block text-[0.68rem] font-semibold tracking-[0.14em] text-muted uppercase"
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
        <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}

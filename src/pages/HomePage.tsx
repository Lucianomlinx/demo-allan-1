import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ContactForm } from "@/components/ContactForm";
import { DemoNotice } from "@/components/DemoNotice";
import {
  ArrowRightIcon,
  CheckIcon,
  InstagramIcon,
  SearchIcon,
} from "@/components/Icons";
import {
  AccordionItem,
  EASE_EXPO,
  Reveal,
  RevealLine,
  Stagger,
  StaggerItem,
  VIEWPORT,
} from "@/components/Motion";
import { PropertyCard } from "@/components/PropertyCard";
import { PublishedReviews } from "@/components/PublishedReviews";
import { BrokerAvatar, Container, Eyebrow, WhatsAppButton } from "@/components/ui";
import { SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { pluralize } from "@/lib/format";
import { BROKER_PHOTO, REGION_IMAGES } from "@/lib/media";
import { buildCatalogPath, Link, useRouter } from "@/lib/router";
import {
  CATEGORY_CARDS,
  FAQS,
  REGION_CARDS,
  STEPS,
  TRUST_PILLARS,
} from "@/lib/site";
import { whatsappUrl, whatsappUrlAbout } from "@/lib/whatsapp";
import {
  BEDROOM_OPTIONS,
  REGION_LABELS,
  TYPE_LABELS,
  type Property,
  type PropertyRegion,
  type PropertyType,
} from "@/types/property";
import { isPublicReview, type Review } from "@/types/review";

export function HomePage({ properties, reviews }: { properties: Property[]; reviews: Review[] }) {
  useDocumentMeta(SITE_CONFIG.seo.defaultTitle, SITE_CONFIG.seo.defaultDescription);
  const { navigate } = useRouter();

  const [regiao, setRegiao] = useState<PropertyRegion | "">("");
  const [tipo, setTipo] = useState<PropertyType | "">("");
  const [quartos, setQuartos] = useState("");
  const [busca, setBusca] = useState("");

  const published = properties.filter((item) => item.status === "publicado");
  const featured = published.filter((item) => item.featured).slice(0, 6);
  const hasDemoItems = featured.some((item) => item.isDemo);
  const publicReviews = reviews.filter((review) =>
    isPublicReview(review) && (review.propertyId === null || properties.some((property) =>
      property.id === review.propertyId && property.status === "publicado" && !property.isDemo,
    )),
  ).slice(0, 3);

  function handleQuickSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(buildCatalogPath({ regiao, tipo, quartos, busca }));
  }

  return (
    <>
      {/* Abertura em plano único, com a orla do Recife como contexto real. */}
      <section id="inicio" aria-labelledby="titulo-inicio" className="relative isolate min-h-[690px] overflow-hidden bg-dark text-white sm:min-h-[680px] lg:min-h-[720px]">
        <img src={REGION_IMAGES.recifeOrla} alt="Vista dos prédios da orla do Recife e do mar" width={1120} height={747} fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 h-full w-full origin-bottom scale-[1.18] object-cover object-[55%_50%] sm:scale-100 sm:object-center" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <Container className="flex min-h-[690px] flex-col justify-end pb-16 pt-28 sm:min-h-[680px] sm:pb-20 lg:min-h-[720px] lg:pb-24">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .26, ease: EASE_EXPO }} className="max-w-3xl">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[.12em] text-accent"><span className="h-px w-8 bg-accent" /> Corretor de imóveis · Recife e litoral sul</p>
            <h1 id="titulo-inicio" className="mt-5 font-display text-[2.25rem] font-semibold leading-[1.02] tracking-[-.01em] text-white sm:text-[3.25rem] lg:text-[3.75rem]">Allan Sales<span className="text-accent">.</span></h1>
            <h2 className="mt-3 max-w-2xl font-display text-[1.75rem] font-medium leading-tight text-white sm:text-[2.1rem] lg:text-[2.5rem]">O próximo endereço começa com uma boa escolha.</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-text-on-dark-muted sm:text-[1.0625rem]">Imóveis em Recife e no litoral sul de Pernambuco, com atendimento direto de quem conhece a região e entende o que importa para você.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton href={whatsappUrl()} variant="whats" size="lg" className="w-full sm:w-auto">Conversar com Allan</WhatsAppButton>
              <Link to="/imoveis" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-[.94rem] font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white/20">Explorar imóveis <ArrowRightIcon className="h-4 w-4" /></Link>
            </div>
          </motion.div>
        </Container>
        <p className="absolute bottom-3 right-5 text-[.65rem] text-white/65">Imagem ilustrativa da orla do Recife</p>
      </section>

      <section aria-label="Busca rápida" className="border-b border-border bg-surface-elevated py-7 sm:py-9">
        <Container>
          <form onSubmit={handleQuickSearch} className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-12 xl:gap-4">
            <div className="xl:col-span-3"><label htmlFor="busca-home-texto" className="mb-2 block text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">O que você procura?</label><input id="busca-home-texto" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: orla, varanda..." className="field" /></div>
            <div className="xl:col-span-3"><label htmlFor="busca-home-regiao" className="mb-2 block text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">Região</label><select id="busca-home-regiao" value={regiao} onChange={(e) => setRegiao(e.target.value as PropertyRegion | "")} className="field"><option value="">Todas as regiões</option>{(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => <option key={key} value={key}>{REGION_LABELS[key]}</option>)}</select></div>
            <div className="xl:col-span-2"><label htmlFor="busca-home-tipo" className="mb-2 block text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">Tipo</label><select id="busca-home-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as PropertyType | "")} className="field"><option value="">Todos os tipos</option>{(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => <option key={key} value={key}>{TYPE_LABELS[key]}</option>)}</select></div>
            <div className="xl:col-span-2"><label htmlFor="busca-home-quartos" className="mb-2 block text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">Quartos</label><select id="busca-home-quartos" value={quartos} onChange={(e) => setQuartos(e.target.value)} className="field"><option value="">Qualquer</option>{BEDROOM_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
            <button type="submit" className="inline-flex h-[46px] items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-hover sm:col-span-2 xl:col-span-2"><SearchIcon className="h-4 w-4" /> Buscar imóveis</button>
          </form>
        </Container>
      </section>

      {/* Destaques */}
      <section
        id="destaques"
        aria-labelledby="titulo-destaques"
        className="bg-paper py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow number="01">Seleção em destaque</Eyebrow>
              <h2
                id="titulo-destaques"
                className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-forest sm:text-[2.25rem] lg:text-[2.5rem]"
              >
                Exemplos de imóveis e <em className="italic text-clay-deep">lançamentos.</em>
              </h2>
            </div>

            <Link
              to="/imoveis"
              className="group inline-flex items-center gap-2 self-start rounded-full border border-ink/15 px-5 py-2.5 text-[0.86rem] font-medium text-forest transition hover:border-forest hover:bg-cream sm:self-auto"
            >
              Ver catálogo completo ({published.length})
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          {hasDemoItems && (
            <Reveal delay={0.08} className="mt-7">
              <DemoNotice compact />
            </Reveal>
          )}

          {featured.length > 0 ? (
            <Stagger className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3" stagger={0.07}>
              {featured.map((property, index) => (
                <StaggerItem key={property.id} className={index === 0 ? "lg:col-span-3" : ""}>
                  <PropertyCard property={property} wide={index === 0} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="mt-8 rounded-2xl border border-line bg-cream/60 p-8 text-center">
              <p className="text-[0.95rem] text-muted">
                Nenhum imóvel destacado no momento. Consulte Allan Sales pelo WhatsApp para
                receber as opções disponíveis.
              </p>
            </div>
          )}
        </Container>
      </section>

      {/* Categorias */}
      <section
        id="categorias"
        aria-labelledby="titulo-categorias"
        className="bg-cream py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <Reveal className="max-w-2xl">
            <Eyebrow number="02">Categorias</Eyebrow>
            <h2
              id="titulo-categorias"
              className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-forest sm:text-[2.25rem] lg:text-[2.5rem]"
            >
              Cada fase pede um <em className="italic text-clay-deep">tipo de endereço.</em>
            </h2>
            <p className="mt-3 max-w-xl text-[0.98rem] leading-[1.7] text-muted">
              Escolha a categoria para abrir o catálogo já filtrado.
            </p>
          </Reveal>

          <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
            {CATEGORY_CARDS.map((category, index) => {
              const count = published.filter((item) => item.category === category.id).length;
              return (
                <StaggerItem key={category.id}>
                  <Link
                    to={buildCatalogPath({ categoria: category.id })}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-line bg-paper p-6 transition duration-200 hover:-translate-y-1 hover:border-forest/30 hover:shadow-soft"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-forest via-clay to-clay-light transition-transform duration-200 ease-out group-hover:scale-x-100"
                    />
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-[1.65rem] leading-none text-clay-deep italic">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-full bg-cream px-2.5 py-0.5 text-[0.7rem] font-medium text-muted">
                          {pluralize(count, "opção", "opções")}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-[1.65rem] leading-tight text-forest transition-colors group-hover:text-clay-deep">
                        {category.title}
                      </h3>
                      <p className="mt-2 text-[0.88rem] leading-[1.65] text-muted">
                        {category.description}
                      </p>
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-forest">
                      Filtrar categoria
                      <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </Container>
      </section>

      {/* Regiões atendidas */}
      <section
        id="regioes"
        aria-labelledby="titulo-regioes"
        className="bg-paper py-16 sm:py-20 lg:py-24"
      >
        <Container>
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow number="03">Regiões atendidas</Eyebrow>
              <h2
                id="titulo-regioes"
                className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-forest sm:text-[2.25rem] lg:text-[2.5rem]"
              >
                Do Recife ao <em className="italic text-clay-deep">litoral sul de Pernambuco.</em>
              </h2>
            </div>

            <a
              href={whatsappUrlAbout("Quero confirmar se você atende no meu bairro ou praia.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 self-start text-[0.88rem] font-medium text-forest underline decoration-clay/60 underline-offset-[6px] transition hover:decoration-forest sm:self-auto"
            >
              Consultar outra cidade de PE
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </Reveal>

          <Stagger className="mt-10 grid gap-6 lg:grid-cols-3" stagger={0.08}>
            {REGION_CARDS.map((region) => {
              const count = published.filter((item) => item.region === region.id).length;
              return (
                <StaggerItem key={region.id}>
                  <Link
                    to={buildCatalogPath({ regiao: region.id })}
                    className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-cream/65 transition duration-200 hover:-translate-y-1 hover:border-forest/30 hover:shadow-lift"
                  >
                    <div className="relative aspect-[3/2] overflow-hidden bg-sand">
                      <img
                        src={region.image}
                        alt={region.imageAlt}
                        width={960}
                        height={640}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-200 ease-out group-hover:scale-[1.015]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-forest-deep/65 to-transparent"
                      />
                      <span className="absolute bottom-3 left-3.5 rounded-full bg-paper/90 px-3 py-1 text-[0.68rem] font-semibold text-forest backdrop-blur-sm">
                        {pluralize(count, "modelo", "modelos")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-clay-deep uppercase">
                        {region.subtitle}
                      </p>
                      <h3 className="mt-2 font-display text-[1.6rem] leading-tight text-forest transition-colors group-hover:text-clay-deep">
                        {region.title}
                      </h3>
                      <p className="mt-2 text-[0.88rem] leading-[1.65] text-muted">
                        {region.description}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.8rem] font-medium text-forest">
                        Ver opções na região
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>

          <p className="mt-5 text-[0.76rem] leading-relaxed text-muted">
            Fotos ilustrativas das regiões. A lista exata de bairros e praias atendidos
            presencialmente é confirmada diretamente com Allan Sales no agendamento.
          </p>
        </Container>
      </section>

      {/* Como funciona e blocos de confiança */}
      <section
        id="como-funciona"
        aria-labelledby="titulo-como-funciona"
        className="relative overflow-hidden bg-forest py-16 text-cream sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="lines-dark pointer-events-none absolute inset-0 opacity-65"
        />

        <Container className="relative">
          <Reveal className="max-w-3xl">
            <Eyebrow number="04" tone="dark">
              Como funciona
            </Eyebrow>
            <h2
              id="titulo-como-funciona"
              className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-cream sm:text-[2.25rem] lg:text-[2.5rem]"
            >
              Três passos, <em className="italic text-clay-light">clareza do início ao fim.</em>
            </h2>
          </Reveal>

          <RevealLine className="mt-10 bg-cream/15" />

          <Stagger className="grid gap-8 pt-10 lg:grid-cols-3 lg:gap-10" stagger={0.09}>
            {STEPS.map((step) => (
              <StaggerItem
                key={step.number}
                className="lg:border-l lg:border-cream/15 lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
              >
                <span className="font-display text-[2.7rem] leading-none text-clay-light italic">
                  {step.number}
                </span>
                <h3 className="mt-4 font-display text-[1.68rem] leading-[1.12] text-cream">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[0.93rem] leading-[1.72] text-cream/75">{step.text}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <RevealLine className="mt-12 bg-cream/15" delay={0.12} />

          <Stagger
            className="grid gap-4 pt-10 sm:grid-cols-2 lg:grid-cols-4"
            stagger={0.07}
            delayChildren={0.08}
          >
            {TRUST_PILLARS.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <div className="h-full border-t border-white/20 pt-5">
                  <CheckIcon className="h-5 w-5 text-accent" />
                  <h3 className="mt-3.5 text-[0.95rem] font-medium text-cream">{pillar.title}</h3>
                  <p className="mt-1.5 text-[0.83rem] leading-relaxed text-cream/70">
                    {pillar.text}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Sobre Allan Sales */}
      <section
        id="sobre"
        aria-labelledby="titulo-sobre"
        className="bg-cream py-16 sm:py-20 lg:py-24"
      >
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-5">
            <motion.figure
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: .26, ease: EASE_EXPO }}
              className="mx-auto w-full max-w-[430px] text-center lg:mx-0"
            >
              <div className="mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-full border-[6px] border-surface ring-1 ring-accent/40 shadow-[var(--shadow-card)]">
                <img src={BROKER_PHOTO} alt="Foto de Allan Sales, corretor de imóveis" width={483} height={483} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
              </div>
              <p className="mt-6 font-display text-2xl font-semibold text-primary">Allan Sales<span className="text-accent-ink">.</span></p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[.08em] text-accent-ink">Corretor de imóveis · Recife/PE</p>
              <figcaption className="mt-4 text-xs leading-relaxed text-text-muted">Foto provisória do perfil comercial. Allan pode enviar um retrato em maior resolução.</figcaption>
            </motion.figure>
          </div>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <Eyebrow number="05">Quem vai te atender</Eyebrow>
            <h2
              id="titulo-sobre"
              className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-forest sm:text-[2.25rem] lg:text-[2.5rem]"
            >
              {SITE_CONFIG.brand.name}, atendimento{" "}
              <em className="italic text-clay-deep">próximo e transparente.</em>
            </h2>

            <div className="mt-5 grid gap-4 text-[0.98rem] leading-[1.75] text-muted sm:text-[1.03rem]">
              <p>
                Atuo como corretor de imóveis em {SITE_CONFIG.brand.regionFull}, com foco especial
                em empreendimentos Moura Dubeux no Nordeste. Meu trabalho começa ouvindo a sua
                rotina, o seu objetivo e o que não pode faltar no próximo endereço.
              </p>
              <p>
                Se uma opção não fizer sentido para o seu momento, eu digo com franqueza. Se alguma
                informação depender de confirmação da construtora ou do proprietário, busco a
                resposta oficial antes de avançarmos.
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="border-t border-border pt-5">
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-clay-deep uppercase">
                  Dado do perfil · confirmar antes de publicar
                </p>
                <p className="mt-2 font-display text-[1.65rem] leading-[1.1] text-forest">
                  {SITE_CONFIG.credentials.bioSalesClaim.text}
                </p>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-muted">
                  Informação vinda da apresentação do perfil. Aguardando confirmação de Allan antes
                  da publicação definitiva.
                </p>
              </div>

              <div className="border-t border-border pt-5">
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted uppercase">
                  Registro e atuação
                </p>
                <p className="mt-2 text-[0.92rem] font-medium text-forest">
                  {SITE_CONFIG.credentials.creci.publicFallback}
                </p>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-muted">
                  {SITE_CONFIG.brand.independenceNotice}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <WhatsAppButton href={whatsappUrl()} variant="whats">Conversar com Allan</WhatsAppButton>
              <a
                href={SITE_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-5 py-3 text-[0.88rem] font-medium text-forest transition hover:border-forest hover:bg-white"
              >
                <InstagramIcon className="h-4 w-4" />
                {SITE_CONFIG.contact.instagramHandle}
              </a>
            </div>
          </Reveal>
        </Container>
      </section>

      {publicReviews.length > 0 && <section className="bg-paper py-16 sm:py-20">
        <Container><PublishedReviews reviews={publicReviews} /></Container>
      </section>}

      {/* Perguntas frequentes */}
      <section
        id="perguntas"
        aria-labelledby="titulo-perguntas"
        className="bg-paper py-16 sm:py-20 lg:py-24"
      >
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <Eyebrow number="06">Perguntas frequentes</Eyebrow>
            <h2
              id="titulo-perguntas"
              className="mt-4 font-display text-[1.75rem] leading-[1.04] tracking-[-0.01em] text-balance text-forest sm:text-[2.25rem] lg:text-[2.5rem]"
            >
              Dúvidas comuns antes de <em className="italic text-clay-deep">começar.</em>
            </h2>
            <p className="mt-4 max-w-md text-[0.98rem] leading-[1.72] text-muted">
              Se a sua pergunta não estiver na lista, envie uma mensagem pelo WhatsApp.
            </p>
            <a
              href={whatsappUrlAbout("Tenho uma dúvida antes de começar.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-6 inline-flex items-center gap-2 text-[0.9rem] font-medium text-forest underline decoration-clay/60 underline-offset-[6px] transition hover:decoration-forest"
            >
              Fazer uma pergunta
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.08}>
            <div className="divide-y divide-line border-y border-line">
              {FAQS.map((faq, index) => (
                <AccordionItem
                  key={faq.question}
                  question={faq.question}
                  answer={faq.answer}
                  defaultOpen={index === 0}
                />
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Contato */}
      <section
        id="contato"
        aria-labelledby="titulo-contato"
        className="relative overflow-hidden bg-forest py-16 text-cream sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="lines-dark pointer-events-none absolute inset-0 opacity-55"
        />

        <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <Eyebrow number="07" tone="dark">
              Vamos conversar
            </Eyebrow>
            <h2
              id="titulo-contato"
              className="mt-4 font-display text-[2.15rem] leading-[1.03] tracking-[-0.01em] text-balance text-cream sm:text-[2.25rem] lg:text-[3.15rem]"
            >
              O próximo passo é <em className="italic text-clay-light">uma conversa.</em>
            </h2>

            <p className="mt-4 max-w-md text-[0.98rem] leading-[1.75] text-cream/75">
              Preencha os campos ou chame diretamente pelo WhatsApp. {SITE_CONFIG.brand.shortName}{" "}
              responde para alinhar opções reais de acordo com o que você busca.
            </p>

            <div className="mt-7 flex items-center gap-3.5 rounded-2xl border border-cream/15 bg-white/[0.05] p-3.5 backdrop-blur-sm">
              <BrokerAvatar size="lg" className="ring-clay-light/50" alt="" />
              <div className="min-w-0">
                <p className="text-[0.65rem] font-medium tracking-[0.16em] text-clay-light uppercase">
                  Quem responde
                </p>
                <p className="truncate font-display text-[1.45rem] leading-tight text-cream">
                  {SITE_CONFIG.brand.name}
                </p>
                <p className="truncate text-[0.78rem] text-cream/70">
                  {SITE_CONFIG.brand.specialty}
                </p>
              </div>
            </div>

            <dl className="mt-7 space-y-5 border-t border-cream/15 pt-6">
              <div>
                <dt className="text-[0.62rem] font-medium tracking-[0.2em] text-cream/65 uppercase">
                  WhatsApp
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[1.05rem] font-medium text-cream underline decoration-clay-light/60 underline-offset-[6px] transition hover:decoration-cream"
                  >
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[0.62rem] font-medium tracking-[0.2em] text-cream/65 uppercase">
                  Instagram
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={SITE_CONFIG.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[0.95rem] text-cream/85 underline-offset-4 transition hover:text-cream hover:underline"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {SITE_CONFIG.contact.instagramHandle}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[0.62rem] font-medium tracking-[0.2em] text-cream/65 uppercase">
                  Região de atuação
                </dt>
                <dd className="mt-1.5 text-[0.95rem] text-cream/85">
                  {SITE_CONFIG.brand.regionFull}
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <ContactForm />
          </Reveal>
        </Container>
      </section>
    </>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AdminPropertyEditor, createEmptyProperty } from "@/components/AdminPropertyEditor";
import { AdminReviews } from "@/components/AdminReviews";
import { PropertyArtwork } from "@/components/PropertyArtwork";
import { EASE_EXPO } from "@/components/Motion";
import {
  ArrowLeftIcon,
  CheckIcon,
  EditIcon,
  ExternalIcon,
  InfoIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
} from "@/components/Icons";
import { Container, Eyebrow } from "@/components/ui";
import { PENDING_ITEMS, SITE_CONFIG } from "@/config/site";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import {
  clearAdminSession,
  isAccessHashConfigured,
  readAdminSession,
  startDemoSession,
  verifyAccessPassphrase,
  type AdminSessionMode,
} from "@/lib/auth";
import { formatArea, formatPropertyPrice, pluralize } from "@/lib/format";
import { buildPropertyPath, Link } from "@/lib/router";
import { estimateStorageBytes, type StorageResult } from "@/lib/storage";
import { CATEGORY_LABELS, REGION_LABELS, type Property } from "@/types/property";
import type { Review } from "@/types/review";

type AdminPageProps = {
  properties: Property[];
  reviews: Review[];
  fromLocalOverride: boolean;
  storageNotice: string | null;
  onSaveAll: (next: Property[]) => StorageResult;
  onSaveReviews: (next: Review[]) => StorageResult;
  onDeletePropertyReviews: (propertyId: string) => StorageResult;
  onResetDefaults: () => StorageResult;
};

type AdminTab = "imoveis" | "avaliacoes" | "midia" | "pendencias";

export function AdminPage({
  properties,
  reviews,
  fromLocalOverride,
  storageNotice,
  onSaveAll,
  onSaveReviews,
  onDeletePropertyReviews,
  onResetDefaults,
}: AdminPageProps) {
  useDocumentMeta(
    `Área do corretor | ${SITE_CONFIG.brand.name}`,
    `Painel de gerenciamento local de imóveis e mídia de ${SITE_CONFIG.brand.name}.`,
  );

  const hashConfigured = isAccessHashConfigured();
  const [session, setSession] = useState<AdminSessionMode>(() => readAdminSession());
  const [passphrase, setPassphrase] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>("imoveis");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{ property: Property; isNew: boolean } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (session !== "locked") window.scrollTo({ top: 0, behavior: "instant" });
  }, [session]);

  useEffect(() => {
    if (editing) window.scrollTo({ top: 0, behavior: "instant" });
  }, [editing]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter((item) =>
      [item.title, item.neighborhoodLabel, REGION_LABELS[item.region], CATEGORY_LABELS[item.category]]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [properties, search]);

  const allMedia = useMemo(
    () =>
      properties.flatMap((property) =>
        property.media.map((media, index) => ({
          propertyId: property.id,
          propertyTitle: property.title,
          isCover: index === 0,
          media,
        })),
      ),
    [properties],
  );

  async function handleUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    if (!passphrase.trim()) {
      setAuthError("Digite a chave de acesso configurada.");
      return;
    }
    setChecking(true);
    try {
      const ok = await verifyAccessPassphrase(passphrase);
      if (ok) {
        setSession("configured");
        setPassphrase("");
      } else {
        setAuthError("Chave de acesso incorreta.");
      }
    } finally {
      setChecking(false);
    }
  }

  function handleOpenDemo() {
    startDemoSession();
    setSession("demo");
  }

  function handleLock() {
    clearAdminSession();
    setSession("locked");
    setEditing(null);
  }

  function commit(next: Property[], successText: string) {
    const result = onSaveAll(next);
    if (result.ok) {
      setFeedback({ kind: "ok", text: successText });
    } else {
      setFeedback({ kind: "error", text: result.error });
    }
    return result.ok;
  }

  function handleSaveProperty(updated: Property) {
    if (!editing) return;
    const next = editing.isNew
      ? [updated, ...properties]
      : properties.map((item) => (item.id === updated.id ? updated : item));

    if (
      commit(
        next,
        editing.isNew
          ? "Novo imóvel salvo localmente neste navegador."
          : "Alterações do imóvel salvas localmente.",
      )
    ) {
      setEditing(null);
    }
  }

  function handleToggleFeatured(propertyId: string) {
    const next = properties.map((item) =>
      item.id === propertyId ? { ...item, featured: !item.featured } : item,
    );
    commit(next, "Destaque atualizado.");
  }

  function handleToggleStatus(propertyId: string) {
    const next = properties.map((item) =>
      item.id === propertyId
        ? {
            ...item,
            status: item.status === "publicado" ? ("rascunho" as const) : ("publicado" as const),
          }
        : item,
    );
    commit(next, "Visibilidade atualizada.");
  }

  function handleDeleteProperty(propertyId: string) {
    const next = properties.filter((item) => item.id !== propertyId);
    if (commit(next, "Imóvel removido da lista local.")) {
      const result = onDeletePropertyReviews(propertyId);
      if (!result.ok) setFeedback({ kind: "error", text: `Imóvel excluído, mas as avaliações vinculadas não puderam ser removidas: ${result.error}` });
      setConfirmDeleteId(null);
    }
  }

  function handleReset() {
    const result = onResetDefaults();
    setConfirmReset(false);
    setEditing(null);
    setFeedback(result.ok
      ? { kind: "ok", text: "Catálogo demonstrativo restaurado e avaliações locais removidas." }
      : { kind: "error", text: `Imóveis restaurados, mas houve um problema com as avaliações: ${result.error}` });
  }

  if (session === "locked") {
    return (
      <section className="bg-cream py-14 sm:py-20">
        <Container className="max-w-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-muted hover:text-forest"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Voltar ao site público
          </Link>

          <div className="mt-6 rounded-[1.25rem] border border-line bg-paper p-7 shadow-soft sm:p-9">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-cream">
              <LockIcon className="h-5 w-5" />
            </div>
            <h1 className="mt-5 font-display text-[2.1rem] leading-tight text-forest">
              Área do corretor
            </h1>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">
              Espaço para gerenciar imóveis, informações, fotos, avaliações e pendências antes da publicação.
            </p>

            {hashConfigured ? (
              <form onSubmit={handleUnlock} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="chave-corretor"
                    className="block text-[0.8rem] font-medium text-forest"
                  >
                    Chave de acesso
                  </label>
                  <input
                    id="chave-corretor"
                    type="password"
                    autoComplete="current-password"
                    value={passphrase}
                    onChange={(event) => setPassphrase(event.target.value)}
                    placeholder="Digite a chave configurada"
                    className="field mt-1.5"
                  />
                  {authError && (
                    <p role="alert" className="mt-1.5 text-[0.8rem] font-medium text-clay-deep">
                      {authError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={checking}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-forest px-6 py-3.5 text-[0.92rem] font-medium text-cream transition hover:bg-forest-deep disabled:opacity-60"
                >
                  {checking ? "Verificando..." : "Entrar"}
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-dashed border-clay/60 bg-cream p-4 text-[0.84rem] leading-relaxed text-ink/85">
                  <p className="font-semibold text-forest">
                    Nenhuma senha padrão foi incluída neste código.
                  </p>
                  <p className="mt-1.5 text-muted">
                    Este ambiente é uma versão estática sem servidor. Antes de publicar em
                    produção, o acesso deve ser protegido no servidor e conectado a um banco de
                    dados. Enquanto isso, você pode testar o painel em modo de demonstração local:
                    todas as alterações ficam guardadas apenas neste navegador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenDemo}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-forest px-6 py-3.5 text-[0.92rem] font-medium text-cream transition hover:bg-forest-deep"
                >
                  Abrir em modo de demonstração local
                </button>
              </div>
            )}
          </div>
        </Container>
      </section>
    );
  }

  const storageKb = Math.round(estimateStorageBytes() / 1024);

  return (
    <section className="bg-cream py-10 sm:py-14">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow number="AS">Área do corretor</Eyebrow>
            <h1 className="mt-3 font-display text-[2.2rem] leading-tight text-forest sm:text-[2.8rem]">
              Gestão do catálogo
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/imoveis"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-4 py-2 text-[0.82rem] font-medium text-forest hover:border-forest"
            >
              Ver catálogo público
              <ExternalIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLock}
              className="cursor-pointer rounded-full border border-ink/15 bg-paper px-4 py-2 text-[0.82rem] font-medium text-muted hover:border-forest hover:text-forest"
            >
              Sair
            </button>
          </div>
        </div>

        <div
          role="note"
          className="mt-5 flex flex-col gap-2 rounded-2xl border border-dashed border-clay/65 bg-paper px-4 py-3 text-[0.82rem] leading-relaxed text-ink/85 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay-deep" />
            <p>
              <strong className="font-semibold text-forest">
                {session === "demo" ? "Modo de demonstração local:" : "Armazenamento local ativo:"}
              </strong>{" "}
               as alterações são salvas apenas neste navegador ({storageKb} KB usados) e não ficam
               visíveis para outros aparelhos até a integração com servidor. Não é uma autenticação segura para produção.
            </p>
          </div>
          {fromLocalOverride && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="shrink-0 cursor-pointer self-start text-[0.78rem] font-medium text-clay-deep underline underline-offset-4 sm:self-center"
            >
              Restaurar exemplos iniciais
            </button>
          )}
          {confirmReset && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer rounded-full bg-clay-deep px-3 py-1 text-[0.76rem] font-medium text-cream"
              >
                Confirmar restauração
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer text-[0.76rem] text-muted"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {storageNotice && (
          <p className="mt-4 rounded-xl border border-clay/50 bg-paper px-4 py-2.5 text-[0.82rem] text-clay-deep">
            {storageNotice}
          </p>
        )}

        {feedback && (
          <p
            role="status"
            className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[0.84rem] font-medium ${
              feedback.kind === "ok"
                ? "border-forest/25 bg-paper text-forest"
                : "border-clay/60 bg-paper text-clay-deep"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckIcon className="h-4 w-4" />
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="cursor-pointer text-[0.76rem] underline"
            >
              Fechar
            </button>
          </p>
        )}

        {!editing && <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-paper px-5 py-4">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.15em] text-muted">Imóveis cadastrados</p>
            <p className="mt-1 font-display text-[2rem] leading-none text-forest">{properties.length}</p>
            <p className="mt-1 text-xs text-muted">{properties.filter((item) => item.status === "publicado").length} publicados</p>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-5 py-4">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.15em] text-muted">Avaliações</p>
            <p className="mt-1 font-display text-[2rem] leading-none text-forest">{reviews.length}</p>
            <p className="mt-1 text-xs text-muted">{reviews.filter((item) => item.status === "publicado" && item.confirmed).length} autorizadas</p>
          </div>
          <div className="rounded-2xl border border-line bg-paper px-5 py-4">
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.15em] text-muted">Fotos vinculadas</p>
            <p className="mt-1 font-display text-[2rem] leading-none text-forest">{allMedia.length}</p>
            <p className="mt-1 text-xs text-muted">Editáveis nas fichas dos imóveis</p>
          </div>
        </div>}

        {/* Abas */}
        {!editing && (
          <div
            role="tablist"
            aria-label="Seções da área do corretor"
            className="mt-7 flex flex-wrap gap-2 border-b border-line pb-3"
          >
            {(
              [
                { id: "imoveis", label: `Imóveis (${properties.length})` },
                { id: "avaliacoes", label: `Avaliações (${reviews.length})` },
                { id: "midia", label: `Mídia (${allMedia.length})` },
                { id: "pendencias", label: `Pendências (${PENDING_ITEMS.length})` },
              ] as const
            ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={`relative z-0 min-h-11 cursor-pointer rounded-full px-4 py-2 text-[0.84rem] font-medium transition-colors ${
                    tab === item.id
                      ? "text-cream"
                      : "border border-line bg-paper text-forest hover:border-forest/40"
                  }`}
                >
                  {tab === item.id && (
                    <motion.span
                      layoutId="admin-tab-pill"
                      transition={{ type: "spring", stiffness: 390, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-forest"
                    />
                  )}
                  {item.label}
                </button>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={editing ? `edit-${editing.property.id}` : `tab-${tab}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: EASE_EXPO }}
          className="mt-6"
        >
          {editing ? (
            <AdminPropertyEditor
              initial={editing.property}
              isNew={editing.isNew}
              existingSlugs={properties
                .filter((item) => item.id !== editing.property.id)
                .map((item) => item.slug)}
              onSave={handleSaveProperty}
              onCancel={() => setEditing(null)}
            />
          ) : tab === "imoveis" ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-md">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                  <label htmlFor="admin-busca" className="sr-only">
                    Filtrar imóveis cadastrados
                  </label>
                  <input
                    id="admin-busca"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Buscar por título, região ou categoria..."
                    className="field field-compact pl-10"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEditing({ property: createEmptyProperty(), isNew: true })
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-[0.86rem] font-medium text-cream hover:bg-forest-deep"
                >
                  <PlusIcon className="h-4 w-4" />
                  Novo imóvel
                </button>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-line bg-paper p-8 text-center text-[0.92rem] text-muted">
                  Nenhum imóvel encontrado para esta busca.
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((property) => {
                    const price = formatPropertyPrice(property);
                    const cover = property.media[0];
                    return (
                      <article
                        key={property.id}
                        className="flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center"
                      >
                        <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:w-36">
                          {cover ? (
                            <img src={cover.src} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <PropertyArtwork property={property} className="!p-3 [&>span:nth-last-child(2)]:!text-xs [&>span:last-child]:hidden" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[0.64rem] font-semibold tracking-[0.1em] uppercase ${
                                property.status === "publicado"
                                  ? "bg-forest text-cream"
                                  : "bg-sand text-muted"
                              }`}
                            >
                              {property.status === "publicado" ? "Publicado" : "Rascunho"}
                            </span>
                            {property.isDemo && (
                              <span className="rounded-full border border-dashed border-clay/60 px-2.5 py-0.5 text-[0.64rem] font-medium text-clay-deep uppercase">
                                Demonstração
                              </span>
                            )}
                            {property.featured && (
                              <span className="rounded-full bg-cream px-2.5 py-0.5 text-[0.64rem] font-medium text-forest uppercase">
                                Destaque
                              </span>
                            )}
                          </div>

                           <h2 className="mt-1.5 line-clamp-2 font-display text-[1.4rem] leading-tight text-forest">
                            {property.title}
                          </h2>
                          <p className="mt-0.5 text-[0.8rem] text-muted">
                            {REGION_LABELS[property.region]} · {formatArea(property.areaSqm)} ·{" "}
                            {pluralize(property.bedrooms, "quarto", "quartos")} ·{" "}
                            <strong className="font-medium text-ink">{price.label}</strong>
                          </p>
                        </div>

                         <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(property.id)}
                            aria-label={
                              property.featured ? "Remover dos destaques" : "Marcar como destaque"
                            }
                             className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-cream text-clay-deep hover:border-forest sm:h-9 sm:w-9"
                          >
                            <StarIcon className="h-4 w-4" filled={property.featured} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(property.id)}
                             className="min-h-11 cursor-pointer rounded-xl border border-line bg-cream px-3 py-2 text-[0.76rem] font-medium text-forest hover:border-forest sm:min-h-0"
                          >
                            {property.status === "publicado" ? "Ocultar" : "Publicar"}
                          </button>
                          {property.status === "publicado" && (
                            <Link
                              to={buildPropertyPath(property.slug)}
                              aria-label={`Abrir página de ${property.title}`}
                               className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-cream text-forest hover:border-forest sm:h-9 sm:w-9"
                            >
                              <ExternalIcon className="h-4 w-4" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditing({ property, isNew: false })}
                             className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-forest px-3.5 py-2 text-[0.78rem] font-medium text-cream hover:bg-forest-deep sm:min-h-0"
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                            Editar
                          </button>

                          {confirmDeleteId === property.id ? (
                            <div className="flex items-center gap-1.5 pl-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteProperty(property.id)}
                               className="min-h-11 cursor-pointer rounded-xl bg-clay-deep px-3 py-2 text-[0.76rem] font-medium text-cream sm:min-h-0"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="cursor-pointer px-1.5 text-[0.76rem] text-muted"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(property.id)}
                              aria-label={`Excluir ${property.title}`}
                               className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-cream text-clay-deep hover:border-clay sm:h-9 sm:w-9"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === "avaliacoes" ? (
            <AdminReviews reviews={reviews} properties={properties} onSave={onSaveReviews} />
          ) : tab === "midia" ? (
            <div className="space-y-4">
              <p className="text-[0.88rem] text-muted">
                Imagens vinculadas aos imóveis cadastrados. Para adicionar, trocar a capa ou
                reordenar, abra o imóvel em edição.
              </p>
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {allMedia.map((entry) => (
                  <figure
                    key={`${entry.propertyId}-${entry.media.id}`}
                    className="overflow-hidden rounded-2xl border border-line bg-paper"
                  >
                    <div className="relative aspect-[3/2] bg-sand">
                      <img
                        src={entry.media.src}
                        alt={entry.media.alt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {entry.isCover && (
                        <span className="absolute top-2 left-2 rounded-full bg-forest px-2.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.1em] text-cream uppercase">
                          Capa
                        </span>
                      )}
                      {entry.media.isUploaded && (
                        <span className="absolute top-2 right-2 rounded-full bg-primary px-2.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                          Enviada
                        </span>
                      )}
                    </div>
                    <figcaption className="p-3">
                      <p className="truncate text-[0.8rem] font-medium text-forest">
                        {entry.propertyTitle}
                      </p>
                      <p className="mt-0.5 truncate text-[0.72rem] text-muted">
                        {entry.media.caption || entry.media.alt}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="max-w-2xl text-[0.9rem] leading-relaxed text-muted">
                Lista dos itens que precisam ser confirmados com {SITE_CONFIG.brand.name} ou
                integrados em servidor antes da publicação oficial. Os dados centrais ficam em{" "}
                <code className="rounded bg-paper px-1.5 py-0.5 text-[0.82rem] text-forest">
                  src/config/site.ts
                </code>
                .
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                {PENDING_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-dashed border-clay/55 bg-paper p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display text-[1.4rem] leading-tight text-forest">
                        {item.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.1em] text-clay-deep uppercase">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-[0.85rem] leading-relaxed text-muted">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  );
}

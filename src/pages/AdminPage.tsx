import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AdminPropertyEditor, createEmptyProperty } from "@/components/AdminPropertyEditor";
import { AdminPropertyInfoPanel } from "@/components/AdminPropertyInfoPanel";
import { AdminReviewEditor, createEmptyReview } from "@/components/AdminReviewEditor";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  BuildingIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  EditIcon,
  ExternalIcon,
  EyeIcon,
  EyeOffIcon,
  FileTextIcon,
  ImageIcon,
  InfoIcon,
  LockIcon,
  MessageIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/Icons";
import { EASE_EXPO } from "@/components/Motion";
import { StarRating } from "@/components/StarRating";
import { BrokerAvatar, Container, Eyebrow, PropertyMediaFallback } from "@/components/ui";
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
import {
  computeReviewStats,
  formatArea,
  formatDateBR,
  formatPropertyPrice,
  formatRating,
  pluralize,
} from "@/lib/format";
import { buildPropertyPath, Link } from "@/lib/router";
import {
  createBackupJson,
  estimateStorageBytes,
  parseBackupJson,
  type BackupPayload,
  type SaveResult,
} from "@/lib/storage";
import {
  AVAILABILITY_LABELS,
  CATEGORY_LABELS,
  REGION_LABELS,
  TYPE_LABELS,
  type Property,
  type PropertyRegion,
  type PropertyType,
} from "@/types/property";
import { REVIEW_STATUS_LABELS, type Review } from "@/types/review";

export type AdminTab = "imoveis" | "informacoes" | "avaliacoes" | "midia" | "pendencias";

type AdminPageProps = {
  properties: Property[];
  reviews: Review[];
  fromLocalOverride: boolean;
  storageNotice: string | null;
  initialTab?: AdminTab;
  onSaveProperties: (next: Property[]) => SaveResult;
  onSaveReviews: (next: Review[]) => SaveResult;
  onRestoreBackup: (properties: Property[], reviews: Review[]) => SaveResult;
  onResetDefaults: (alsoClearReviews: boolean) => void;
};

export function AdminPage({
  properties,
  reviews,
  fromLocalOverride,
  storageNotice,
  initialTab = "imoveis",
  onSaveProperties,
  onSaveReviews,
  onRestoreBackup,
  onResetDefaults,
}: AdminPageProps) {
  useDocumentMeta(
    `Painel administrativo | ${SITE_CONFIG.brand.name}`,
    `Painel de gerenciamento de imóveis, informações, avaliações e mídia de ${SITE_CONFIG.brand.name}.`,
  );

  const hashConfigured = isAccessHashConfigured();
  const [session, setSession] = useState<AdminSessionMode>(() => readAdminSession());
  const [passphrase, setPassphrase] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingImport, setPendingImport] = useState<BackupPayload | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Estado da aba Imóveis
  const [propSearch, setPropSearch] = useState("");
  const [propStatusFilter, setPropStatusFilter] = useState<"" | "publicado" | "rascunho">("");
  const [propRegionFilter, setPropRegionFilter] = useState<"" | PropertyRegion>("");
  const [propTypeFilter, setPropTypeFilter] = useState<"" | PropertyType>("");
  const [editingProperty, setEditingProperty] = useState<{
    property: Property;
    isNew: boolean;
    focusSection?: "top" | "media";
  } | null>(null);
  const [confirmDeletePropId, setConfirmDeletePropId] = useState<string | null>(null);

  // Estado da aba Avaliações
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewStatusFilter, setReviewStatusFilter] = useState<"" | "publicado" | "oculto">("");
  const [reviewPropFilter, setReviewPropFilter] = useState<string>("");
  const [editingReview, setEditingReview] = useState<{
    review: Review;
    isNew: boolean;
  } | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  // Estado da aba Mídia
  const [mediaPropFilter, setMediaPropFilter] = useState<string>("");
  const [mediaUploadedOnly, setMediaUploadedOnly] = useState(false);
  const [confirmDeleteMediaKey, setConfirmDeleteMediaKey] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Estatísticas reais
  const publishedPropertiesCount = useMemo(
    () => properties.filter((item) => item.status === "publicado").length,
    [properties],
  );
  const draftPropertiesCount = properties.length - publishedPropertiesCount;
  const featuredPropertiesCount = useMemo(
    () => properties.filter((item) => item.featured).length,
    [properties],
  );
  const realPropertiesCount = useMemo(
    () => properties.filter((item) => !item.isDemo).length,
    [properties],
  );
  const publishedReviews = useMemo(
    () => reviews.filter((item) => item.status === "publicado"),
    [reviews],
  );
  const reviewStats = useMemo(() => computeReviewStats(publishedReviews), [publishedReviews]);

  const propertyTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of properties) map.set(item.id, item.title);
    return map;
  }, [properties]);

  const reviewCountByPropertyId = useMemo(() => {
    const map = new Map<string, number>();
    for (const review of reviews) {
      if (review.propertyId) {
        map.set(review.propertyId, (map.get(review.propertyId) ?? 0) + 1);
      }
    }
    return map;
  }, [reviews]);

  const filteredProperties = useMemo(() => {
    const q = propSearch.trim().toLowerCase();
    return properties.filter((item) => {
      if (propStatusFilter && item.status !== propStatusFilter) return false;
      if (propRegionFilter && item.region !== propRegionFilter) return false;
      if (propTypeFilter && item.type !== propTypeFilter) return false;
      if (!q) return true;
      return [
        item.title,
        item.code ?? "",
        item.builder ?? "",
        item.neighborhoodLabel,
        REGION_LABELS[item.region],
        CATEGORY_LABELS[item.category],
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [properties, propSearch, propStatusFilter, propRegionFilter, propTypeFilter]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    return reviews.filter((item) => {
      if (reviewStatusFilter && item.status !== reviewStatusFilter) return false;
      if (reviewPropFilter === "__geral__" && item.propertyId !== null) return false;
      if (reviewPropFilter && reviewPropFilter !== "__geral__" && item.propertyId !== reviewPropFilter) {
        return false;
      }
      if (!q) return true;
      const linkedTitle = item.propertyId ? (propertyTitleById.get(item.propertyId) ?? "") : "";
      return [item.authorName, item.authorRole, item.comment, item.source, linkedTitle]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [reviews, reviewSearch, reviewStatusFilter, reviewPropFilter, propertyTitleById]);

  const allMedia = useMemo(
    () =>
      properties.flatMap((property) =>
        property.media.map((media, index) => ({
          propertyId: property.id,
          propertyTitle: property.title,
          propertyMediaCount: property.media.length,
          index,
          isCover: index === 0,
          media,
        })),
      ),
    [properties],
  );

  const filteredMedia = useMemo(
    () =>
      allMedia.filter((entry) => {
        if (mediaPropFilter && entry.propertyId !== mediaPropFilter) return false;
        if (mediaUploadedOnly && !entry.media.isUploaded) return false;
        return true;
      }),
    [allMedia, mediaPropFilter, mediaUploadedOnly],
  );

  // Autenticação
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
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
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
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }

  function handleLock() {
    clearAdminSession();
    setSession("locked");
    setEditingProperty(null);
    setEditingReview(null);
  }

  // Persistência com feedback
  function commitProperties(next: Property[], successText: string): boolean {
    const result = onSaveProperties(next);
    if (result.ok) {
      setFeedback({ kind: "ok", text: successText });
      return true;
    }
    setFeedback({ kind: "error", text: result.error });
    return false;
  }

  function commitReviews(next: Review[], successText: string): boolean {
    const result = onSaveReviews(next);
    if (result.ok) {
      setFeedback({ kind: "ok", text: successText });
      return true;
    }
    setFeedback({ kind: "error", text: result.error });
    return false;
  }

  // Ações de imóveis
  function startNewProperty() {
    setEditingReview(null);
    setTab("imoveis");
    setEditingProperty({ property: createEmptyProperty(), isNew: true, focusSection: "top" });
  }

  function handleSavePropertyFromEditor(updated: Property) {
    if (!editingProperty) return;
    const next = editingProperty.isNew
      ? [updated, ...properties]
      : properties.map((item) => (item.id === updated.id ? updated : item));

    if (
      commitProperties(
        next,
        editingProperty.isNew
          ? `Imóvel "${updated.title}" criado e salvo neste navegador.`
          : `Alterações de "${updated.title}" salvas com sucesso.`,
      )
    ) {
      setEditingProperty(null);
    }
  }

  function handleSavePropertyInfo(updated: Property): boolean {
    const next = properties.map((item) => (item.id === updated.id ? updated : item));
    return commitProperties(next, `Informações de "${updated.title}" atualizadas.`);
  }

  function handleDuplicateProperty(source: Property) {
    const existingSlugs = new Set(properties.map((item) => item.slug));
    let suffix = 1;
    let candidateSlug = `${source.slug}-copia`;
    while (existingSlugs.has(candidateSlug)) {
      suffix += 1;
      candidateSlug = `${source.slug}-copia-${suffix}`;
    }

    const copy: Property = {
      ...source,
      id: `imovel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      slug: candidateSlug,
      title: `${source.title} (cópia)`,
      status: "rascunho",
      featured: false,
      description: [...source.description],
      differentials: [...source.differentials],
      media: source.media.map((m, i) => ({ ...m, id: `m-${Date.now()}-${i}` })),
      map: { ...source.map },
      specs: source.specs ? source.specs.map((s, i) => ({ ...s, id: `sp-${Date.now()}-${i}` })) : undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    commitProperties([copy, ...properties], `Cópia criada como rascunho: "${copy.title}".`);
  }

  function handleToggleFeaturedProperty(propertyId: string) {
    const target = properties.find((item) => item.id === propertyId);
    const next = properties.map((item) =>
      item.id === propertyId ? { ...item, featured: !item.featured } : item,
    );
    commitProperties(
      next,
      target?.featured ? "Imóvel removido dos destaques." : "Imóvel marcado como destaque.",
    );
  }

  function handleTogglePropertyStatus(propertyId: string) {
    const target = properties.find((item) => item.id === propertyId);
    const nextStatus = target?.status === "publicado" ? "rascunho" : "publicado";
    const next = properties.map((item) =>
      item.id === propertyId ? { ...item, status: nextStatus as Property["status"] } : item,
    );
    commitProperties(
      next,
      nextStatus === "publicado" ? "Imóvel publicado no catálogo." : "Imóvel ocultado como rascunho.",
    );
  }

  function handleDeleteProperty(propertyId: string) {
    const target = properties.find((item) => item.id === propertyId);
    const nextProperties = properties.filter((item) => item.id !== propertyId);
    const linkedCount = reviews.filter((r) => r.propertyId === propertyId).length;

    if (linkedCount > 0) {
      const nextReviews = reviews.map((review) =>
        review.propertyId === propertyId ? { ...review, propertyId: null } : review,
      );
      const result = onRestoreBackup(nextProperties, nextReviews);
      if (result.ok) {
        setConfirmDeletePropId(null);
        setFeedback({
          kind: "ok",
          text: `Imóvel "${target?.title ?? ""}" excluído. ${pluralize(linkedCount, "avaliação vinculada foi mantida", "avaliações vinculadas foram mantidas")} como atendimento geral.`,
        });
      } else {
        setFeedback({ kind: "error", text: result.error });
      }
      return;
    }

    if (commitProperties(nextProperties, `Imóvel "${target?.title ?? ""}" excluído.`)) {
      setConfirmDeletePropId(null);
    }
  }

  // Ações de avaliações
  function startNewReview(defaultPropertyId: string | null = null) {
    setEditingProperty(null);
    setTab("avaliacoes");
    setEditingReview({ review: createEmptyReview(defaultPropertyId), isNew: true });
  }

  function handleSaveReview(updated: Review) {
    if (!editingReview) return;
    const next = editingReview.isNew
      ? [updated, ...reviews]
      : reviews.map((item) => (item.id === updated.id ? updated : item));

    if (
      commitReviews(
        next,
        editingReview.isNew
          ? `Avaliação de ${updated.authorName} cadastrada.`
          : `Avaliação de ${updated.authorName} atualizada.`,
      )
    ) {
      setEditingReview(null);
    }
  }

  function handleToggleFeaturedReview(reviewId: string) {
    const target = reviews.find((item) => item.id === reviewId);
    const next = reviews.map((item) =>
      item.id === reviewId ? { ...item, featured: !item.featured } : item,
    );
    commitReviews(
      next,
      target?.featured
        ? "Avaliação removida dos destaques da inicial."
        : "Avaliação destacada na página inicial.",
    );
  }

  function handleToggleReviewStatus(reviewId: string) {
    const target = reviews.find((item) => item.id === reviewId);
    const nextStatus = target?.status === "publicado" ? "oculto" : "publicado";
    const next = reviews.map((item) =>
      item.id === reviewId ? { ...item, status: nextStatus as Review["status"] } : item,
    );
    commitReviews(
      next,
      nextStatus === "publicado" ? "Avaliação publicada no site." : "Avaliação ocultada.",
    );
  }

  function handleDeleteReview(reviewId: string) {
    const target = reviews.find((item) => item.id === reviewId);
    const next = reviews.filter((item) => item.id !== reviewId);
    if (commitReviews(next, `Avaliação de ${target?.authorName ?? ""} excluída.`)) {
      setConfirmDeleteReviewId(null);
    }
  }

  // Ações rápidas na aba Mídia
  function handleSetMediaCover(propertyId: string, mediaId: string) {
    const next = properties.map((property) => {
      if (property.id !== propertyId) return property;
      const index = property.media.findIndex((m) => m.id === mediaId);
      if (index <= 0) return property;
      const copy = [...property.media];
      const [chosen] = copy.splice(index, 1);
      copy.unshift(chosen);
      return { ...property, media: copy, updatedAt: new Date().toISOString().slice(0, 10) };
    });
    commitProperties(next, "Foto definida como capa do imóvel.");
  }

  function handleRemoveMediaFromTab(propertyId: string, mediaId: string) {
    const property = properties.find((item) => item.id === propertyId);
    if (!property) return;
    const willBeEmpty = property.media.length <= 1;
    const next = properties.map((item) =>
      item.id === propertyId
        ? {
            ...item,
            media: item.media.filter((m) => m.id !== mediaId),
            updatedAt: new Date().toISOString().slice(0, 10),
          }
        : item,
    );
    if (
      commitProperties(
        next,
        willBeEmpty
          ? "Foto removida. O imóvel voltou a exibir o bloco tipográfico vinho e dourado."
          : "Foto removida do imóvel.",
      )
    ) {
      setConfirmDeleteMediaKey(null);
    }
  }

  // Cópia de segurança (JSON) e restauração
  function handleDownloadCopy() {
    const content = createBackupJson(properties, reviews);
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `allan-sales-copia-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback({ kind: "ok", text: "Cópia dos dados baixada em formato JSON." });
  }

  async function handleSelectImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      if (!parsed.ok) {
        setFeedback({ kind: "error", text: parsed.error });
        return;
      }
      setPendingImport(parsed.data);
    } catch {
      setFeedback({ kind: "error", text: "Não foi possível ler o arquivo selecionado." });
    }
  }

  function handleConfirmImport() {
    if (!pendingImport) return;
    const result = onRestoreBackup(pendingImport.properties, pendingImport.reviews);
    if (result.ok) {
      setFeedback({
        kind: "ok",
        text: `Cópia importada: ${pluralize(pendingImport.properties.length, "imóvel", "imóveis")} e ${pluralize(pendingImport.reviews.length, "avaliação", "avaliações")}.`,
      });
      setPendingImport(null);
      setEditingProperty(null);
      setEditingReview(null);
    } else {
      setFeedback({ kind: "error", text: result.error });
    }
  }

  function handleReset(alsoClearReviews: boolean) {
    onResetDefaults(alsoClearReviews);
    setConfirmReset(false);
    setEditingProperty(null);
    setEditingReview(null);
    setFeedback({
      kind: "ok",
      text: alsoClearReviews
        ? "Exemplos iniciais restaurados e avaliações limpas."
        : "Catálogo demonstrativo de imóveis restaurado.",
    });
  }

  // Tela de entrada (trava sem senha padrão embutida)
  if (session === "locked") {
    return (
      <section className="stone-dark relative overflow-hidden py-14 text-white sm:py-20">
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />
        <Container className="relative max-w-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-text-on-dark-muted hover:text-accent"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Voltar ao site público
          </Link>

          <div className="mt-6 rounded-[4px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-9">
            <div className="flex items-center gap-3.5">
              <BrokerAvatar size="lg" className="ring-primary/15" />
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] bg-primary text-white">
                <LockIcon className="h-4 w-4" />
              </div>
            </div>

            <h1 className="mt-5 font-display text-[clamp(1.65rem,7vw,2.15rem)] leading-tight font-semibold text-primary">
              Painel administrativo
            </h1>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-text-muted">
              Controle completo de imóveis, informações técnicas, avaliações de clientes, fotos e
              pendências de {SITE_CONFIG.brand.name}.
            </p>

            {hashConfigured ? (
              <form onSubmit={handleUnlock} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="chave-corretor"
                    className="block text-[0.8rem] font-medium text-primary"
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
                    <p role="alert" className="mt-1.5 text-[0.8rem] font-medium text-accent-ink">
                      {authError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={checking}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-[4px] bg-primary px-6 py-3.5 text-[0.92rem] font-medium text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
                >
                  {checking ? "Verificando..." : "Entrar no painel"}
                </button>
              </form>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="rounded-[4px] border border-dashed border-accent-ink/60 bg-background p-4 text-[0.84rem] leading-relaxed text-text-primary/85">
                  <p className="font-semibold text-primary">
                    Nenhuma senha padrão foi incluída neste código.
                  </p>
                  <p className="mt-1.5 text-text-muted">
                    Este site roda em modo estático sem servidor. Ao entrar abaixo, você testa todo
                    o gerenciamento de imóveis, informações e avaliações com salvamento local neste
                    navegador. Para proteger com chave na publicação, defina a variável{" "}
                    <code className="rounded bg-surface px-1 py-0.5 text-[0.76rem] break-all text-primary sm:break-normal">
                      VITE_ADMIN_ACCESS_HASH
                    </code>{" "}
                    ou conecte a um servidor.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenDemo}
                  className="inline-flex w-full cursor-pointer items-center justify-center rounded-[4px] bg-primary px-6 py-3.5 text-[0.92rem] font-medium text-white shadow-sm transition hover:bg-primary-hover"
                >
                  Entrar no painel administrativo
                </button>
              </div>
            )}
          </div>
        </Container>
      </section>
    );
  }

  const storageKb = Math.round(estimateStorageBytes() / 1024);
  const isEditing = Boolean(editingProperty || editingReview);

  const tabs: { id: AdminTab; label: string; count: number; icon: React.ReactNode }[] = [
    { id: "imoveis", label: "Imóveis", count: properties.length, icon: <BuildingIcon className="h-4 w-4" /> },
    { id: "informacoes", label: "Informações", count: properties.length, icon: <FileTextIcon className="h-4 w-4" /> },
    { id: "avaliacoes", label: "Avaliações", count: reviews.length, icon: <MessageIcon className="h-4 w-4" /> },
    { id: "midia", label: "Mídia", count: allMedia.length, icon: <ImageIcon className="h-4 w-4" /> },
    { id: "pendencias", label: "Pendências", count: PENDING_ITEMS.length, icon: <InfoIcon className="h-4 w-4" /> },
  ];

  return (
    <>
      <section className="stone-dark relative overflow-hidden border-b border-white/10 py-8 text-white sm:py-11">
        <div aria-hidden="true" className="grain-surface pointer-events-none absolute inset-0" />
        <Container className="relative">
          {/* Cabeçalho do painel */}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-4">
              <BrokerAvatar size="lg" className="hidden sm:inline-block" alt="" />
              <div>
                <Eyebrow tone="dark">Painel administrativo · /admin</Eyebrow>
                <h1 className="mt-2 font-display text-[1.9rem] leading-[1.1] font-bold tracking-[-0.015em] text-white sm:text-[2.4rem]">
                  Gestão do site
                </h1>
                <p className="mt-1 text-[0.88rem] font-light text-text-on-dark-muted">
                  Adicione, edite, oculte ou exclua imóveis, informações detalhadas, avaliações e
                  fotos.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center lg:shrink-0 lg:justify-end">
              {!isEditing && (
                <>
                  <button
                    type="button"
                    onClick={startNewProperty}
                    className="btn-gold btn-sm min-h-[42px] whitespace-nowrap"
                  >
                    <PlusIcon className="h-4 w-4 shrink-0" />
                    Novo imóvel
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewReview(null)}
                    className="btn-charcoal btn-sm min-h-[42px] whitespace-nowrap"
                  >
                    <PlusIcon className="h-4 w-4 shrink-0" />
                    Nova avaliação
                  </button>
                </>
              )}
              <Link
                to="/"
                className="btn-charcoal btn-sm min-h-[42px] whitespace-nowrap"
              >
                Ver site
                <ExternalIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
              <button
                type="button"
                onClick={handleLock}
                className="min-h-[42px] cursor-pointer rounded-[4px] border border-white/15 bg-transparent px-3.5 py-2 text-[0.8125rem] font-semibold whitespace-nowrap text-text-on-dark-muted transition-colors hover:border-white/40 hover:text-white"
              >
                Sair
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-background py-7 sm:py-10">
        <Container>
          {/* Cartões de resumo */}
          {!isEditing && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            <SummaryCard
              icon={<BuildingIcon className="h-4 w-4 text-accent-ink" />}
              label="Imóveis"
              value={String(properties.length)}
              detail={`${publishedPropertiesCount} ${publishedPropertiesCount === 1 ? "publicado" : "publicados"} · ${draftPropertiesCount} ${draftPropertiesCount === 1 ? "rascunho" : "rascunhos"}`}
            />
            <SummaryCard
              icon={<StarIcon className="h-4 w-4 text-accent-ink" filled />}
              label="Destaques"
              value={String(featuredPropertiesCount)}
              detail={`${realPropertiesCount} ${realPropertiesCount === 1 ? "real" : "reais"} · ${properties.length - realPropertiesCount} ${properties.length - realPropertiesCount === 1 ? "modelo" : "modelos"}`}
            />
            <SummaryCard
              icon={<MessageIcon className="h-4 w-4 text-accent-ink" />}
              label="Avaliações"
              value={String(reviews.length)}
              detail={
                reviewStats.count > 0
                  ? `${reviewStats.count} ${reviewStats.count === 1 ? "publicada" : "publicadas"} · média ${formatRating(reviewStats.average)}/5`
                  : "Nenhuma publicada ainda"
              }
            />
            <SummaryCard
              icon={<ImageIcon className="h-4 w-4 text-accent-ink" />}
              label="Fotos"
              value={String(allMedia.length)}
              detail={`${storageKb} KB locais`}
            />
          </div>
        )}

        {/* Faixa de armazenamento e cópia de segurança */}
        <div
          role="note"
          className="mt-5 flex flex-col gap-3 rounded-[4px] border border-dashed border-accent-ink/65 bg-surface px-4 py-3 text-[0.8rem] leading-relaxed text-text-primary/85 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
            <p>
              <strong className="font-semibold text-primary">
                {session === "demo" ? "Salvamento local ativo:" : "Acesso liberado (local):"}
              </strong>{" "}
              as alterações ficam guardadas neste navegador e aparecem imediatamente nas páginas do
              site. Use <strong className="font-medium text-primary">Baixar cópia</strong> para
              salvar seus dados em arquivo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-3 py-1.5 text-[0.75rem] font-medium text-primary hover:border-primary"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Baixar cópia
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-3 py-1.5 text-[0.75rem] font-medium text-primary hover:border-primary"
            >
              <UploadIcon className="h-3.5 w-3.5" />
              Importar cópia
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleSelectImportFile}
              className="sr-only"
              aria-label="Selecionar arquivo JSON de cópia"
            />

            {(fromLocalOverride || reviews.length > 0) && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="cursor-pointer px-1 text-[0.75rem] font-medium text-accent-ink underline underline-offset-4 hover:text-primary"
              >
                Restaurar padrões
              </button>
            )}
          </div>
        </div>

        {/* Confirmação de restauração */}
        {confirmReset && (
          <div
            role="alertdialog"
            aria-label="Confirmar restauração"
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-accent-ink/60 bg-surface px-4 py-3 text-[0.82rem]"
          >
            <p className="text-text-primary">
              Deseja voltar aos 6 imóveis de demonstração iniciais?
              {reviews.length > 0 ? " Você também pode optar por apagar as avaliações locais." : ""}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleReset(false)}
                className="cursor-pointer rounded-[4px] bg-primary px-3.5 py-1.5 text-[0.76rem] font-medium text-white"
              >
                Restaurar só imóveis
              </button>
              {reviews.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleReset(true)}
                  className="cursor-pointer rounded-[4px] bg-primary px-3.5 py-1.5 text-[0.76rem] font-medium text-white"
                >
                  Restaurar tudo
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer px-2 text-[0.76rem] text-text-muted hover:text-primary"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Confirmação de importação */}
        {pendingImport && (
          <div
            role="alertdialog"
            aria-label="Confirmar importação de cópia"
            className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-primary/35 bg-surface px-4 py-3 text-[0.82rem]"
          >
            <p className="text-text-primary">
              O arquivo contém{" "}
              <strong className="font-semibold text-primary">
                {pluralize(pendingImport.properties.length, "imóvel", "imóveis")}
              </strong>{" "}
              e{" "}
              <strong className="font-semibold text-primary">
                {pluralize(pendingImport.reviews.length, "avaliação", "avaliações")}
              </strong>
              . Deseja substituir os dados atuais deste navegador?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmImport}
                className="cursor-pointer rounded-[4px] bg-primary px-3.5 py-1.5 text-[0.76rem] font-medium text-white"
              >
                Confirmar importação
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="cursor-pointer px-2 text-[0.76rem] text-text-muted hover:text-primary"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {storageNotice && (
          <p className="mt-3 rounded-[4px] border border-accent-ink/50 bg-surface px-4 py-2.5 text-[0.82rem] text-accent-ink">
            {storageNotice}
          </p>
        )}

        <AnimatePresence>
          {feedback && (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE_EXPO }}
              className={`mt-4 flex items-center justify-between gap-3 rounded-[4px] border px-4 py-3 text-[0.84rem] font-medium ${
                feedback.kind === "ok"
                  ? "border-primary/25 bg-surface text-primary"
                  : "border-accent-ink/60 bg-surface text-accent-ink"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <CheckIcon className="h-4 w-4 shrink-0" />
                {feedback.text}
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="shrink-0 cursor-pointer text-[0.76rem] underline"
              >
                Fechar
              </button>
            </motion.p>
          )}
        </AnimatePresence>

        {/* Abas principais (deslizáveis no celular) */}
        {!isEditing && (
          <div
            role="tablist"
            aria-label="Seções do painel administrativo"
            className="no-scrollbar -mx-4 mt-7 flex flex-nowrap gap-2 overflow-x-auto border-b border-border px-4 pb-3.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(item.id);
                    setConfirmDeletePropId(null);
                    setConfirmDeleteReviewId(null);
                    setConfirmDeleteMediaKey(null);
                  }}
                  className={`relative z-0 inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-[4px] border px-3.5 py-2 text-[0.82rem] font-semibold whitespace-nowrap transition-colors sm:px-4 ${
                    active
                      ? "border-transparent text-white"
                      : "border-border bg-surface text-primary hover:border-primary/40"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-tab-pill"
                      transition={{ type: "spring", stiffness: 390, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-[4px] bg-primary"
                    />
                  )}
                  {item.icon}
                  <span>{item.label}</span>
                  <span
                    className={`rounded-[4px] px-1.5 py-0.5 text-[0.68rem] leading-none ${
                      active ? "bg-white/18 text-white" : "bg-background text-text-muted"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Conteúdo das abas */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={
              editingProperty
                ? `edit-prop-${editingProperty.property.id}`
                : editingReview
                  ? `edit-rev-${editingReview.review.id}`
                  : `tab-${tab}`
            }
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="mt-6"
          >
            {editingProperty ? (
              <AdminPropertyEditor
                initial={editingProperty.property}
                isNew={editingProperty.isNew}
                focusSection={editingProperty.focusSection}
                existingSlugs={properties
                  .filter((item) => item.id !== editingProperty.property.id)
                  .map((item) => item.slug)}
                onSave={handleSavePropertyFromEditor}
                onCancel={() => setEditingProperty(null)}
              />
            ) : editingReview ? (
              <AdminReviewEditor
                initial={editingReview.review}
                isNew={editingReview.isNew}
                properties={properties}
                onSave={handleSaveReview}
                onCancel={() => setEditingReview(null)}
              />
            ) : tab === "imoveis" ? (
              <div className="space-y-4">
                <div className="grid gap-3 rounded-[4px] border border-border bg-surface p-3.5 sm:grid-cols-2 lg:grid-cols-12">
                  <div className="relative sm:col-span-2 lg:col-span-5">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
                    <label htmlFor="admin-busca" className="sr-only">
                      Filtrar imóveis cadastrados
                    </label>
                    <input
                      id="admin-busca"
                      type="search"
                      value={propSearch}
                      onChange={(event) => setPropSearch(event.target.value)}
                      placeholder="Buscar por título, código, construtora ou bairro..."
                      className="field field-compact pl-10"
                    />
                  </div>

                  <div className="relative min-w-0 lg:col-span-2">
                    <label htmlFor="admin-filtro-vis" className="sr-only">
                      Filtrar por visibilidade
                    </label>
                    <select
                      id="admin-filtro-vis"
                      value={propStatusFilter}
                      onChange={(event) =>
                        setPropStatusFilter(event.target.value as "" | "publicado" | "rascunho")
                      }
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todos</option>
                      <option value="publicado">Publicados</option>
                      <option value="rascunho">Rascunhos</option>
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>

                  <div className="relative min-w-0 lg:col-span-3">
                    <label htmlFor="admin-filtro-reg" className="sr-only">
                      Filtrar por região
                    </label>
                    <select
                      id="admin-filtro-reg"
                      value={propRegionFilter}
                      onChange={(event) =>
                        setPropRegionFilter(event.target.value as "" | PropertyRegion)
                      }
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todas as regiões</option>
                      {(Object.keys(REGION_LABELS) as PropertyRegion[]).map((key) => (
                        <option key={key} value={key}>
                          {REGION_LABELS[key]}
                        </option>
                      ))}
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>

                  <div className="relative min-w-0 sm:col-span-2 lg:col-span-2">
                    <label htmlFor="admin-filtro-tipo" className="sr-only">
                      Filtrar por tipo
                    </label>
                    <select
                      id="admin-filtro-tipo"
                      value={propTypeFilter}
                      onChange={(event) =>
                        setPropTypeFilter(event.target.value as "" | PropertyType)
                      }
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todos os tipos</option>
                      {(Object.keys(TYPE_LABELS) as PropertyType[]).map((key) => (
                        <option key={key} value={key}>
                          {TYPE_LABELS[key]}
                        </option>
                      ))}
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>
                </div>

                {filteredProperties.length === 0 ? (
                  <div className="rounded-[4px] border border-border bg-surface p-8 text-center">
                    <p className="text-[0.94rem] text-text-muted">
                      {properties.length === 0
                        ? "Nenhum imóvel cadastrado ainda."
                        : "Nenhum imóvel encontrado para os filtros aplicados."}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                      {properties.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPropSearch("");
                            setPropStatusFilter("");
                            setPropRegionFilter("");
                            setPropTypeFilter("");
                          }}
                          className="cursor-pointer rounded-[4px] border border-border bg-background px-4 py-2 text-[0.82rem] font-medium text-primary hover:border-primary"
                        >
                          Limpar filtros
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={startNewProperty}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-primary px-5 py-2 text-[0.82rem] font-medium text-white hover:bg-primary-hover"
                      >
                        <PlusIcon className="h-4 w-4" />
                        Novo imóvel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredProperties.map((property) => {
                      const price = formatPropertyPrice(property);
                      const cover = property.media[0];
                      const linkedReviews = reviewCountByPropertyId.get(property.id) ?? 0;
                      return (
                        <article
                          key={property.id}
                          className="flex flex-col gap-3.5 rounded-[4px] border border-border bg-surface p-3.5 transition hover:border-primary/25 sm:p-4 md:flex-row md:items-center md:gap-4"
                        >
                          <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[4px] bg-dark sm:aspect-[4/3] sm:h-40 md:aspect-auto md:h-24 md:w-36">
                            {cover ? (
                              <img
                                src={cover.src}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <PropertyMediaFallback title={property.title} compact />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-[4px] px-2.5 py-0.5 text-[0.63rem] font-semibold tracking-[0.1em] uppercase ${
                                  property.status === "publicado"
                                    ? "bg-primary text-white"
                                    : "bg-surface-elevated text-text-muted"
                                }`}
                              >
                                {property.status === "publicado" ? "Publicado" : "Rascunho"}
                              </span>
                              {property.code && (
                                <span className="rounded-[4px] border border-border bg-background px-2 py-0.5 text-[0.63rem] font-semibold text-primary uppercase">
                                  {property.code}
                                </span>
                              )}
                              {property.isDemo && (
                                <span className="rounded-[4px] border border-dashed border-accent-ink/60 px-2.5 py-0.5 text-[0.63rem] font-medium text-accent-ink uppercase">
                                  Demonstração
                                </span>
                              )}
                              {property.featured && (
                                <span className="rounded-[4px] bg-background px-2.5 py-0.5 text-[0.63rem] font-medium text-primary uppercase">
                                  Destaque
                                </span>
                              )}
                              {property.availability && property.availability !== "sob-consulta" && (
                                <span className="rounded-[4px] bg-surface-elevated px-2.5 py-0.5 text-[0.63rem] font-medium text-primary uppercase">
                                  {AVAILABILITY_LABELS[property.availability]}
                                </span>
                              )}
                            </div>

                            <h2 className="mt-1.5 line-clamp-2 font-display text-[1.25rem] leading-tight font-semibold text-primary sm:truncate sm:text-[1.4rem]">
                              {property.title}
                            </h2>
                            <p className="mt-0.5 text-[0.8rem] text-text-muted tabular-nums">
                              {REGION_LABELS[property.region]} · {formatArea(property.areaSqm)}
                              {property.bedrooms > 0
                                ? ` · ${pluralize(property.bedrooms, "quarto", "quartos")}`
                                : ""}{" "}
                              ·{" "}
                              <strong className="font-semibold whitespace-nowrap text-primary">
                                {price.label}
                              </strong>
                            </p>
                            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.72rem] text-text-muted">
                              <span>{pluralize(property.media.length, "foto", "fotos")}</span>
                              {property.builder && <span>{property.builder}</span>}
                              {linkedReviews > 0 && (
                                <span className="text-accent-ink">
                                  {pluralize(linkedReviews, "avaliação", "avaliações")}
                                </span>
                              )}
                              {property.internalNotes && (
                                <span className="truncate text-primary/75">
                                  Nota: {property.internalNotes}
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3 md:shrink-0 md:border-t-0 md:pt-0">
                            <button
                              type="button"
                              onClick={() => handleToggleFeaturedProperty(property.id)}
                              aria-label={
                                property.featured ? "Remover dos destaques" : "Marcar como destaque"
                              }
                              title={property.featured ? "Remover destaque" : "Destacar"}
                              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-accent-ink hover:border-primary md:h-9 md:w-9"
                            >
                              <StarIcon className="h-4 w-4" filled={property.featured} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTogglePropertyStatus(property.id)}
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-2.5 text-[0.76rem] font-medium text-primary hover:border-primary"
                            >
                              {property.status === "publicado" ? (
                                <>
                                  <EyeOffIcon className="h-3.5 w-3.5" />
                                  Ocultar
                                </>
                              ) : (
                                <>
                                  <EyeIcon className="h-3.5 w-3.5" />
                                  Publicar
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateProperty(property)}
                              aria-label={`Duplicar ${property.title}`}
                              title="Duplicar como rascunho"
                              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-primary hover:border-primary"
                            >
                              <CopyIcon className="h-4 w-4" />
                            </button>
                            {property.status === "publicado" && (
                              <Link
                                to={buildPropertyPath(property.slug)}
                                aria-label={`Abrir página de ${property.title}`}
                                title="Abrir página pública"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-border bg-background text-primary hover:border-primary"
                              >
                                <ExternalIcon className="h-4 w-4" />
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setEditingProperty({ property, isNew: false, focusSection: "top" })
                              }
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] bg-primary px-3.5 text-[0.78rem] font-medium text-white hover:bg-primary-hover"
                            >
                              <EditIcon className="h-3.5 w-3.5" />
                              Editar
                            </button>

                            {confirmDeletePropId === property.id ? (
                              <div className="flex items-center gap-1.5 pl-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProperty(property.id)}
                                  className="cursor-pointer rounded-[4px] bg-primary px-3 py-2 text-[0.76rem] font-medium text-white"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePropId(null)}
                                  className="cursor-pointer px-1.5 text-[0.76rem] text-text-muted"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePropId(property.id)}
                                aria-label={`Excluir ${property.title}`}
                                title="Excluir imóvel"
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-accent-ink hover:border-accent-ink"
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
            ) : tab === "informacoes" ? (
              <AdminPropertyInfoPanel
                properties={properties}
                onSaveProperty={handleSavePropertyInfo}
                onOpenFullEditor={(property) =>
                  setEditingProperty({ property, isNew: false, focusSection: "top" })
                }
              />
            ) : tab === "avaliacoes" ? (
              <div className="space-y-4">
                <div className="grid gap-3 rounded-[4px] border border-border bg-surface p-3.5 sm:grid-cols-2 lg:grid-cols-12">
                  <div className="relative sm:col-span-2 lg:col-span-5">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
                    <label htmlFor="admin-busca-aval" className="sr-only">
                      Filtrar avaliações
                    </label>
                    <input
                      id="admin-busca-aval"
                      type="search"
                      value={reviewSearch}
                      onChange={(event) => setReviewSearch(event.target.value)}
                      placeholder="Buscar por cliente, comentário ou origem..."
                      className="field field-compact pl-10"
                    />
                  </div>

                  <div className="relative lg:col-span-2">
                    <label htmlFor="admin-aval-status" className="sr-only">
                      Filtrar por visibilidade
                    </label>
                    <select
                      id="admin-aval-status"
                      value={reviewStatusFilter}
                      onChange={(event) =>
                        setReviewStatusFilter(event.target.value as "" | "publicado" | "oculto")
                      }
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todas</option>
                      <option value="publicado">Publicadas</option>
                      <option value="oculto">Ocultas</option>
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>

                  <div className="relative lg:col-span-3">
                    <label htmlFor="admin-aval-prop" className="sr-only">
                      Filtrar por imóvel
                    </label>
                    <select
                      id="admin-aval-prop"
                      value={reviewPropFilter}
                      onChange={(event) => setReviewPropFilter(event.target.value)}
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todos os vínculos</option>
                      <option value="__geral__">Atendimento geral</option>
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.title}
                        </option>
                      ))}
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <button
                      type="button"
                      onClick={() => startNewReview(null)}
                      className="inline-flex h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[4px] bg-primary px-4 text-[0.84rem] font-medium text-white hover:bg-primary-hover"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Nova avaliação
                    </button>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <div className="rounded-[4px] border border-dashed border-border bg-surface p-8 text-center sm:p-12">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-[4px] bg-background text-accent-ink">
                      <MessageIcon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-[1.75rem] leading-tight text-primary">
                      Nenhuma avaliação cadastrada ainda.
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-[0.9rem] leading-relaxed text-text-muted">
                      Para manter o site fiel à realidade, nenhuma avaliação é criada
                      automaticamente. Quando você cadastrar e publicar avaliações reais autorizadas
                      pelos clientes, a seção aparece automaticamente no site.
                    </p>
                    <button
                      type="button"
                      onClick={() => startNewReview(null)}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-[4px] bg-primary px-6 py-3 text-[0.88rem] font-medium text-white shadow-sm hover:bg-primary-hover"
                    >
                      <PlusIcon className="h-4 w-4" />
                      Cadastrar primeira avaliação
                    </button>
                  </div>
                ) : filteredReviews.length === 0 ? (
                  <div className="rounded-[4px] border border-border bg-surface p-8 text-center text-[0.92rem] text-text-muted">
                    Nenhuma avaliação encontrada para os filtros atuais.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredReviews.map((review) => {
                      const linkedTitle = review.propertyId
                        ? propertyTitleById.get(review.propertyId)
                        : null;
                      return (
                        <article
                          key={review.id}
                          className="rounded-[4px] border border-border bg-surface p-5 transition hover:border-primary/25"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <StarRating rating={review.rating} size="sm" />
                                <span
                                  className={`rounded-[4px] px-2.5 py-0.5 text-[0.63rem] font-semibold tracking-[0.1em] uppercase ${
                                    review.status === "publicado"
                                      ? "bg-primary text-white"
                                      : "bg-surface-elevated text-text-muted"
                                  }`}
                                >
                                  {REVIEW_STATUS_LABELS[review.status]}
                                </span>
                                {review.featured && (
                                  <span className="rounded-[4px] bg-background px-2.5 py-0.5 text-[0.63rem] font-medium text-primary uppercase">
                                    Destaque
                                  </span>
                                )}
                                {review.isDemo && (
                                  <span className="rounded-[4px] border border-dashed border-accent-ink/60 px-2.5 py-0.5 text-[0.63rem] font-medium text-accent-ink uppercase">
                                    Demonstração
                                  </span>
                                )}
                              </div>

                              <p className="mt-3 text-[0.94rem] leading-[1.68] text-text-primary">
                                “{review.comment}”
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78rem] text-text-muted">
                                <strong className="font-semibold text-primary">
                                  {review.authorName}
                                </strong>
                                {review.authorRole && <span>· {review.authorRole}</span>}
                                <span>· {review.source}</span>
                                {review.date && <span>· {formatDateBR(review.date)}</span>}
                                <span className="rounded-[4px] bg-background px-2.5 py-0.5 text-[0.7rem] font-medium text-primary">
                                  {linkedTitle ?? "Atendimento geral"}
                                </span>
                              </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleFeaturedReview(review.id)}
                                aria-label={
                                  review.featured
                                    ? "Remover avaliação dos destaques"
                                    : "Destacar avaliação"
                                }
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-accent-ink hover:border-primary"
                              >
                                <StarIcon className="h-4 w-4" filled={review.featured} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleReviewStatus(review.id)}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border border-border bg-background px-2.5 text-[0.76rem] font-medium text-primary hover:border-primary"
                              >
                                {review.status === "publicado" ? "Ocultar" : "Publicar"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingReview({ review, isNew: false })}
                                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] bg-primary px-3 text-[0.78rem] font-medium text-white hover:bg-primary-hover"
                              >
                                <EditIcon className="h-3.5 w-3.5" />
                                Editar
                              </button>

                              {confirmDeleteReviewId === review.id ? (
                                <div className="flex items-center gap-1.5 pl-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(review.id)}
                                    className="cursor-pointer rounded-[4px] bg-primary px-3 py-2 text-[0.76rem] font-medium text-white"
                                  >
                                    Confirmar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteReviewId(null)}
                                    className="cursor-pointer px-1.5 text-[0.76rem] text-text-muted"
                                  >
                                    Não
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReviewId(review.id)}
                                  aria-label={`Excluir avaliação de ${review.authorName}`}
                                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[4px] border border-border bg-background text-accent-ink hover:border-accent-ink"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : tab === "midia" ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 rounded-[4px] border border-border bg-surface p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="relative min-w-0 w-full sm:flex-1 sm:max-w-sm">
                    <label htmlFor="admin-midia-prop" className="sr-only">
                      Filtrar mídia por imóvel
                    </label>
                    <select
                      id="admin-midia-prop"
                      value={mediaPropFilter}
                      onChange={(event) => setMediaPropFilter(event.target.value)}
                      className="field field-compact appearance-none pr-8"
                    >
                      <option value="">Todos os imóveis ({allMedia.length} fotos)</option>
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.title} ({property.media.length})
                        </option>
                      ))}
                    </select>
                    <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-[0.82rem] text-primary">
                    <input
                      type="checkbox"
                      checked={mediaUploadedOnly}
                      onChange={(event) => setMediaUploadedOnly(event.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    Mostrar apenas imagens enviadas do aparelho
                  </label>
                </div>

                {filteredMedia.length === 0 ? (
                  <div className="rounded-[4px] border border-dashed border-border bg-surface p-8 text-center">
                    <p className="text-[0.9375rem] font-semibold text-primary">
                      {allMedia.length === 0
                        ? "Nenhuma foto oficial enviada ainda."
                        : "Nenhuma foto encontrada com esse filtro."}
                    </p>
                    <p className="mx-auto mt-1.5 max-w-md text-[0.875rem] text-text-muted">
                      {allMedia.length === 0
                        ? "Sem fotos genéricas de banco: cada imóvel exibe o bloco tipográfico vinho e dourado até você enviar as imagens oficiais editando o imóvel."
                        : "Altere o filtro acima para visualizar outras imagens."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    {filteredMedia.map((entry) => {
                      const key = `${entry.propertyId}-${entry.media.id}`;
                      const parent = properties.find((p) => p.id === entry.propertyId);
                      return (
                        <figure
                          key={key}
                          className="flex flex-col overflow-hidden rounded-[4px] border border-border bg-surface"
                        >
                          <div className="relative aspect-[3/2] bg-surface-elevated">
                            <img
                              src={entry.media.src}
                              alt={entry.media.alt}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            {entry.isCover && (
                              <span className="absolute top-2 left-2 rounded-[4px] bg-primary px-2.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                                Capa
                              </span>
                            )}
                            {entry.media.isUploaded && (
                              <span className="absolute top-2 right-2 rounded-[4px] bg-accent-ink px-2.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.1em] text-white uppercase">
                                Enviada
                              </span>
                            )}
                          </div>
                          <figcaption className="flex flex-1 flex-col p-3">
                            <p className="truncate text-[0.8rem] font-medium text-primary">
                              {entry.propertyTitle}
                            </p>
                            <p className="mt-0.5 truncate text-[0.72rem] text-text-muted">
                              {entry.media.caption || entry.media.alt}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-border/70 pt-2.5">
                              <div className="flex items-center gap-1">
                                {!entry.isCover && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSetMediaCover(entry.propertyId, entry.media.id)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-[0.7rem] font-medium text-primary hover:border-primary"
                                  >
                                    <StarIcon className="h-3 w-3" />
                                    Capa
                                  </button>
                                )}
                                {parent && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingProperty({
                                        property: parent,
                                        isNew: false,
                                        focusSection: "media",
                                      })
                                    }
                                    className="cursor-pointer rounded-lg border border-border bg-background px-2 py-1 text-[0.7rem] font-medium text-primary hover:border-primary"
                                  >
                                    Gerenciar
                                  </button>
                                )}
                              </div>

                              {confirmDeleteMediaKey === key ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveMediaFromTab(entry.propertyId, entry.media.id)
                                    }
                                    className="cursor-pointer rounded-lg bg-primary px-2 py-1 text-[0.68rem] font-medium text-white"
                                  >
                                    Sim
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteMediaKey(null)}
                                    className="cursor-pointer px-1 text-[0.68rem] text-text-muted"
                                  >
                                    Não
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteMediaKey(key)}
                                  aria-label={`Remover foto de ${entry.propertyTitle}`}
                                  title="Remover foto"
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-primary transition-colors hover:border-primary"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-[4px] border border-border bg-surface p-5 text-[0.88rem] leading-relaxed text-text-muted">
                  <p>
                    Situação atual do catálogo:{" "}
                    <strong className="font-semibold text-primary">
                      {pluralize(realPropertiesCount, "imóvel real", "imóveis reais")}
                    </strong>
                    ,{" "}
                    <strong className="font-semibold text-accent-ink">
                      {pluralize(
                        properties.length - realPropertiesCount,
                        "modelo de demonstração",
                        "modelos de demonstração",
                      )}
                    </strong>{" "}
                    e{" "}
                    <strong className="font-semibold text-primary">
                      {pluralize(publishedReviews.length, "avaliação publicada", "avaliações publicadas")}
                    </strong>
                    . Os dados centrais de marca e contato ficam em{" "}
                    <code className="rounded bg-background px-1.5 py-0.5 text-[0.8rem] text-primary">
                      src/config/site.ts
                    </code>
                    .
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {PENDING_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[4px] border border-dashed border-accent-ink/55 bg-surface p-5"
                    >
                      <div className="flex flex-col items-start justify-between gap-2 min-[380px]:flex-row min-[380px]:items-center min-[380px]:gap-3">
                        <h2 className="font-display text-[1.25rem] leading-tight font-semibold text-primary sm:text-[1.4rem]">
                          {item.title}
                        </h2>
                        <span className="shrink-0 rounded-[4px] bg-background px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.1em] text-accent-ink uppercase">
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-2 text-[0.85rem] leading-relaxed text-text-muted">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        </Container>
      </section>
    </>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-[4px] border border-border bg-surface p-3.5 shadow-[var(--shadow-card)] sm:p-5">
      <div className="flex items-center justify-between gap-2 text-[0.65rem] font-semibold tracking-[0.12em] text-text-muted uppercase sm:text-[0.6875rem]">
        <span className="truncate">{label}</span>
        {icon}
      </div>
      <p className="mt-2 font-display text-[1.75rem] leading-none font-semibold text-primary tabular-nums sm:text-[2.25rem]">
        {value}
      </p>
      <p className="mt-1.5 break-words text-[0.72rem] leading-snug text-text-muted sm:text-[0.75rem]">
        {detail}
      </p>
    </div>
  );
}

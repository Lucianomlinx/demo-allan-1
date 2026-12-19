import { useId, useState, type FormEvent } from "react";
import type { Property } from "@/types/property";
import {
  REVIEW_SOURCE_OPTIONS,
  type Review,
  type ReviewRating,
  type ReviewStatus,
} from "@/types/review";
import { ArrowDownIcon, ArrowLeftIcon, StarIcon } from "./Icons";

const MAX_COMMENT_LENGTH = 600;

export function createEmptyReview(defaultPropertyId: string | null = null): Review {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `aval-${Date.now()}`,
    authorName: "",
    authorRole: "",
    rating: 5,
    comment: "",
    propertyId: defaultPropertyId,
    source: "Google",
    date: today,
    status: "publicado",
    featured: true,
    isDemo: false,
    updatedAt: today,
  };
}

type ReviewEditorProps = {
  initial: Review;
  isNew: boolean;
  properties: Property[];
  onSave: (review: Review) => void;
  onCancel: () => void;
};

export function AdminReviewEditor({
  initial,
  isNew,
  properties,
  onSave,
  onCancel,
}: ReviewEditorProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [authorName, setAuthorName] = useState(initial.authorName);
  const [authorRole, setAuthorRole] = useState(initial.authorRole);
  const [rating, setRating] = useState<ReviewRating>(initial.rating);
  const [comment, setComment] = useState(initial.comment);
  const [propertyId, setPropertyId] = useState<string>(initial.propertyId ?? "");
  const [source, setSource] = useState(initial.source);
  const [date, setDate] = useState(initial.date);
  const [status, setStatus] = useState<ReviewStatus>(initial.status);
  const [featured, setFeatured] = useState(initial.featured);
  const [isDemo, setIsDemo] = useState(initial.isDemo);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const cleanName = authorName.trim();
    if (!cleanName) {
      setError("Informe o nome do cliente.");
      return;
    }

    const cleanComment = comment.trim();
    if (cleanComment.length < 10) {
      setError("Escreva o texto da avaliação com pelo menos 10 caracteres.");
      return;
    }

    onSave({
      ...initial,
      authorName: cleanName,
      authorRole: authorRole.trim(),
      rating,
      comment: cleanComment.slice(0, MAX_COMMENT_LENGTH),
      propertyId: propertyId || null,
      source: source.trim() || "Atendimento direto",
      date: date || new Date().toISOString().slice(0, 10),
      status,
      featured,
      isDemo,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 space-y-6 rounded-[4px] border border-border bg-surface p-4 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[0.8rem] font-semibold text-text-muted hover:text-primary"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Voltar para avaliações
          </button>
          <h2 className="mt-1.5 font-display text-[clamp(1.5rem,6vw,1.9rem)] leading-tight font-semibold text-primary">
            {isNew ? "Nova avaliação de cliente" : "Editar avaliação"}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] cursor-pointer rounded-[4px] border border-border px-4 py-2 text-[0.84rem] font-semibold text-primary hover:border-primary sm:px-5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[42px] cursor-pointer rounded-[4px] bg-primary px-4 py-2 text-[0.84rem] font-semibold text-white shadow-sm hover:bg-primary-hover sm:px-6"
          >
            {isNew ? "Salvar avaliação" : "Salvar alterações"}
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[4px] border border-accent-ink/60 bg-background px-4 py-3 text-[0.86rem] font-medium text-accent-ink"
        >
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="block text-[0.78rem] font-medium text-primary">
            Nome do cliente <span className="text-accent-ink">*</span>
          </label>
          <input
            id={`${id}-name`}
            type="text"
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            placeholder="Ex.: Mariana S."
            className="field field-compact mt-1.5"
          />
        </div>

        <div>
          <label htmlFor={`${id}-role`} className="block text-[0.78rem] font-medium text-primary">
            Contexto (opcional)
          </label>
          <input
            id={`${id}-role`}
            type="text"
            value={authorRole}
            onChange={(event) => setAuthorRole(event.target.value)}
            placeholder="Ex.: Comprou na Zona Sul · Recife"
            className="field field-compact mt-1.5"
          />
        </div>

        <div className="sm:col-span-2">
          <p className="block text-[0.78rem] font-medium text-primary">
            Nota <span className="text-accent-ink">*</span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Escolher nota de 1 a 5">
            {([1, 2, 3, 4, 5] as ReviewRating[]).map((star) => {
              const active = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  aria-pressed={rating === star}
                  aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
                  onClick={() => setRating(star)}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] border transition sm:h-11 sm:w-11 ${
                    active
                      ? "border-accent-ink bg-background text-accent"
                      : "border-border bg-white text-text-muted hover:border-primary/40"
                  }`}
                >
                  <StarIcon className="h-5 w-5" filled={active} />
                </button>
              );
            })}
            <span className="w-full pt-1 text-[0.84rem] font-semibold text-primary min-[420px]:ml-2 min-[420px]:w-auto min-[420px]:pt-0">
              {rating} de 5 {rating === 1 ? "estrela" : "estrelas"}
            </span>
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor={`${id}-comment`}
              className="block text-[0.78rem] font-medium text-primary"
            >
              Texto da avaliação <span className="text-accent-ink">*</span>
            </label>
            <span className="text-[0.72rem] text-text-muted">
              {comment.length}/{MAX_COMMENT_LENGTH}
            </span>
          </div>
          <textarea
            id={`${id}-comment`}
            rows={4}
            maxLength={MAX_COMMENT_LENGTH}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Registre exatamente o relato autorizado pelo cliente."
            className="field field-compact mt-1.5 resize-y"
          />
        </div>

        <div>
          <label
            htmlFor={`${id}-property`}
            className="block text-[0.78rem] font-medium text-primary"
          >
            Vincular a um imóvel
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-property`}
              value={propertyId}
              onChange={(event) => setPropertyId(event.target.value)}
              className="field field-compact appearance-none pr-8"
            >
              <option value="">Atendimento geral (Allan Sales)</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          </div>
          <p className="mt-1 text-[0.72rem] text-text-muted">
            Quando vinculada, também aparece na página individual do imóvel.
          </p>
        </div>

        <div>
          <label htmlFor={`${id}-source`} className="block text-[0.78rem] font-medium text-primary">
            Origem da avaliação
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-source`}
              value={source}
              onChange={(event) => setSource(event.target.value)}
              className="field field-compact appearance-none pr-8"
            >
              {REVIEW_SOURCE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          </div>
        </div>

        <div>
          <label htmlFor={`${id}-date`} className="block text-[0.78rem] font-medium text-primary">
            Data
          </label>
          <input
            id={`${id}-date`}
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="field field-compact mt-1.5"
          />
        </div>

        <div>
          <label htmlFor={`${id}-status`} className="block text-[0.78rem] font-medium text-primary">
            Visibilidade
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${id}-status`}
              value={status}
              onChange={(event) => setStatus(event.target.value as ReviewStatus)}
              className="field field-compact appearance-none pr-8"
            >
              <option value="publicado">Publicada no site</option>
              <option value="oculto">Oculta (somente no painel)</option>
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-2 sm:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-primary">
            <input
              type="checkbox"
              checked={featured}
              onChange={(event) => setFeatured(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Destacar na página inicial
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.84rem] text-primary">
            <input
              type="checkbox"
              checked={isDemo}
              onChange={(event) => setIsDemo(event.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Marcar como teste / demonstração
          </label>
        </div>
      </div>

      <p className="rounded-[4px] border border-dashed border-border bg-background px-4 py-3 text-[0.78rem] leading-relaxed text-text-muted">
        Publique somente avaliações reais autorizadas pelo cliente. Se estiver apenas testando a
        aparência da seção, deixe a opção <strong className="text-primary">teste / demonstração</strong>{" "}
        marcada.
      </p>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] w-full cursor-pointer rounded-[4px] border border-border px-5 py-2.5 text-[0.86rem] font-semibold text-primary hover:border-primary sm:w-auto"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="btn-primary w-full sm:w-auto"
        >
          {isNew ? "Salvar avaliação" : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}

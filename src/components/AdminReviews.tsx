import { useMemo, useState, type FormEvent } from "react";
import { CheckIcon, EditIcon, PlusIcon, StarIcon, TrashIcon } from "./Icons";
import type { Property } from "@/types/property";
import type { Review } from "@/types/review";
import type { StorageResult } from "@/lib/storage";

type Props = {
  reviews: Review[];
  properties: Property[];
  onSave: (items: Review[]) => StorageResult;
};

function emptyReview(): Review {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `avaliacao-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    propertyId: null,
    author: "",
    city: "",
    rating: 5,
    text: "",
    date: new Date().toISOString().slice(0, 10),
    status: "rascunho",
    confirmed: false,
  };
}

export function AdminReviews({ reviews, properties, onSave }: Props) {
  const [editing, setEditing] = useState<Review | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todas");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const list = useMemo(() => reviews.filter((review) => {
    const related = properties.find((property) => property.id === review.propertyId);
    const matchesSearch = `${review.author} ${review.city} ${review.text} ${related?.title ?? ""}`
      .toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"));
    return matchesSearch && (filter === "todas" || review.status === filter);
  }), [reviews, properties, search, filter]);

  function persist(next: Review[], message: string): boolean {
    const result = onSave(next);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    setError("");
    setFeedback(message);
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const item: Review = {
      ...editing,
      author: editing.author.trim(),
      city: editing.city.trim(),
      text: editing.text.trim(),
    };
    const related = properties.find((property) => property.id === item.propertyId);
    if (item.author.length < 2 || item.text.length < 15) {
      setError("Informe o nome da pessoa e uma avaliação com pelo menos 15 caracteres.");
      return;
    }
    if (!item.date || item.date > new Date().toISOString().slice(0, 10)) {
      setError("Informe uma data válida que não esteja no futuro.");
      return;
    }
    if (item.status === "publicado" && !item.confirmed) {
      setError("Confirme a origem e a autorização da avaliação antes de publicar.");
      return;
    }
    if (item.status === "publicado" && item.propertyId && (related?.isDemo || related?.status !== "publicado")) {
      setError("Avaliações de imóveis demonstrativos ou não publicados devem permanecer como rascunho.");
      return;
    }
    const next = isNew ? [item, ...reviews] : reviews.map((review) => review.id === item.id ? item : review);
    if (persist(next, isNew ? "Avaliação adicionada neste navegador." : "Avaliação atualizada neste navegador.")) {
      setEditing(null);
      setIsNew(false);
    }
  }

  function handleDelete(id: string) {
    if (persist(reviews.filter((review) => review.id !== id), "Avaliação excluída.")) setConfirmDelete(null);
  }

  const field = "field field-compact mt-1.5";
  const label = "block text-[0.78rem] font-medium text-forest";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[1.9rem] text-forest">Avaliações</h2>
          <p className="mt-1 text-sm text-muted">Nenhuma avaliação foi inventada. Cadastre apenas relatos recebidos e autorizados.</p>
        </div>
        {!editing && <button type="button" onClick={() => { setEditing(emptyReview()); setIsNew(true); setError(""); setFeedback(""); }} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep">
          <PlusIcon className="h-4 w-4" /> Nova avaliação
        </button>}
      </div>

      {feedback && <p role="status" className="rounded-xl border border-forest/20 bg-paper p-3 text-sm text-forest">{feedback}</p>}
      {error && <p role="alert" className="rounded-xl border border-clay/40 bg-paper p-3 text-sm text-clay-deep">{error}</p>}

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-[1.25rem] border border-line bg-paper p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
            <div>
              <h3 className="font-display text-[1.6rem] text-forest">{isNew ? "Nova avaliação" : "Editar avaliação"}</h3>
              <p className="mt-1 text-sm text-muted">Rascunhos não aparecem no site público.</p>
            </div>
            <button type="button" onClick={() => { setEditing(null); setError(""); }} className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm text-forest hover:border-forest">Cancelar</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="review-author" className={label}>Nome da pessoa *</label>
              <input id="review-author" value={editing.author} onChange={(e) => setEditing({ ...editing, author: e.target.value })} maxLength={80} placeholder="Nome autorizado para publicação" className={field} />
            </div>
            <div>
              <label htmlFor="review-city" className={label}>Cidade (opcional)</label>
              <input id="review-city" value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} maxLength={80} placeholder="Ex.: Recife, PE" className={field} />
            </div>
            <div>
              <label htmlFor="review-property" className={label}>Vínculo</label>
              <select id="review-property" value={editing.propertyId ?? ""} onChange={(e) => setEditing({ ...editing, propertyId: e.target.value || null })} className={field}>
                <option value="">Atendimento geral</option>
                {properties.map((property) => <option key={property.id} value={property.id}>{property.title}{property.isDemo ? " (demonstração)" : ""}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="review-date" className={label}>Data do relato *</label>
              <input id="review-date" type="date" max={new Date().toISOString().slice(0, 10)} value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} className={field} />
            </div>
            <div>
              <label htmlFor="review-rating" className={label}>Nota *</label>
              <select id="review-rating" value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} className={field}>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} de 5 estrelas</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="review-status" className={label}>Visibilidade</label>
              <select id="review-status" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Review["status"] })} className={field}>
                <option value="rascunho">Rascunho</option>
                <option value="publicado">Publicado (com autorização)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="review-text" className={label}>Texto original do relato *</label>
              <textarea id="review-text" rows={5} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} maxLength={1200} placeholder="Copie apenas o relato real autorizado, sem alterar o sentido." className={`${field} resize-y`} />
              <p className="mt-1 text-xs text-muted">{editing.text.length}/1200 caracteres</p>
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream p-4 text-sm leading-relaxed text-ink">
            <input type="checkbox" checked={editing.confirmed} onChange={(e) => setEditing({ ...editing, confirmed: e.target.checked })} className="mt-1 h-4 w-4 shrink-0 accent-forest" />
            <span>Confirmo que este relato é real e que a pessoa autorizou o uso público do nome, da nota e do texto. Não publique dados pessoais sem autorização.</span>
          </label>
          {editing.propertyId && properties.find((property) => property.id === editing.propertyId)?.isDemo && <p className="text-sm text-clay-deep">Este imóvel é demonstrativo; a avaliação pode ser salva somente como rascunho.</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => { setEditing(null); setError(""); }} className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm text-forest hover:border-forest">Cancelar</button>
            <button type="submit" className="cursor-pointer rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep">Salvar avaliação</button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Buscar avaliações</span>
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pessoa, imóvel ou texto..." className="field field-compact" />
            </label>
            <label>
              <span className="sr-only">Filtrar avaliações</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="field field-compact sm:w-44">
                <option value="todas">Todas</option>
                <option value="publicado">Publicadas</option>
                <option value="rascunho">Rascunhos</option>
              </select>
            </label>
          </div>
          {list.length === 0 ? <div className="rounded-[1.25rem] border border-dashed border-line bg-paper px-6 py-12 text-center">
            <StarIcon className="mx-auto h-7 w-7 text-clay-deep" />
            <p className="mt-3 font-display text-[1.5rem] text-forest">{reviews.length ? "Nenhuma avaliação encontrada." : "Ainda não há avaliações cadastradas."}</p>
            <p className="mt-1 text-sm text-muted">Comece com uma avaliação real e mantenha como rascunho até confirmar a autorização.</p>
          </div> : <div className="space-y-3">
            {list.map((review) => {
              const related = properties.find((property) => property.id === review.propertyId);
              return <article key={review.id} className="rounded-2xl border border-line bg-paper p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl text-forest">{review.author}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-[0.68rem] font-medium ${review.status === "publicado" ? "bg-forest text-cream" : "bg-cream text-muted"}`}>{review.status === "publicado" ? "Publicado" : "Rascunho"}</span>
                      {review.confirmed && <span className="inline-flex items-center gap-1 text-xs text-forest"><CheckIcon className="h-3.5 w-3.5" /> Autorizado</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted">{review.rating} de 5 estrelas · {review.date.split("-").reverse().join("/")} · {related?.title ?? "Atendimento geral"}{review.city ? ` · ${review.city}` : ""}</p>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink/85">“{review.text}”</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditing(review); setIsNew(false); setError(""); setFeedback(""); }} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium text-forest hover:border-forest"><EditIcon className="h-3.5 w-3.5" /> Editar</button>
                    {confirmDelete === review.id ? <div className="flex items-center gap-2"><button type="button" onClick={() => handleDelete(review.id)} className="cursor-pointer rounded-lg bg-clay-deep px-3 py-2 text-xs text-cream">Confirmar exclusão</button><button type="button" onClick={() => setConfirmDelete(null)} className="cursor-pointer text-xs text-muted">Cancelar</button></div> : <button type="button" onClick={() => setConfirmDelete(review.id)} aria-label={`Excluir avaliação de ${review.author}`} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line text-clay-deep hover:border-clay"><TrashIcon className="h-4 w-4" /></button>}
                  </div>
                </div>
              </article>;
            })}
          </div>}
        </>
      )}
    </div>
  );
}
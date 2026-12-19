import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "@/lib/router";
import { INTEREST_OPTIONS, TIMING_OPTIONS } from "@/lib/site";
import { buildContactMessage, whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon, CopyIcon, WhatsAppIcon } from "./Icons";
import { EASE_EXPO } from "./Motion";

type Errors = {
  nome?: boolean;
  interesse?: boolean;
};

export function ContactForm() {
  const fieldId = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [nome, setNome] = useState("");
  const [interesse, setInteresse] = useState("");
  const [regiao, setRegiao] = useState("");
  const [prazo, setPrazo] = useState("");
  const [recado, setRecado] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [prepared, setPrepared] = useState<{ url: string; message: string } | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const nomeRef = useRef<HTMLInputElement>(null);
  const firstInteresseRef = useRef<HTMLButtonElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!nome.trim()) nextErrors.nome = true;
    if (!interesse) nextErrors.interesse = true;
    setErrors(nextErrors);

    if (nextErrors.nome) {
      nomeRef.current?.focus();
      return;
    }
    if (nextErrors.interesse) {
      firstInteresseRef.current?.focus();
      return;
    }

    const message = buildContactMessage({
      nome: nome.trim(),
      interesse,
      regiao,
      prazo,
      recado,
    });
    const url = whatsappUrl(message);

    setCopiedMsg(false);
    setPrepared({ url, message });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function handleCopyPrepared() {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared.message);
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2400);
    } catch {
      setCopiedMsg(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={`${fieldId}-titulo`}
      className="min-w-0 rounded-[4px] border border-border bg-surface p-5 text-text-primary shadow-[var(--shadow-card)] sm:p-7 lg:p-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3
          id={`${fieldId}-titulo`}
          className="font-sans text-[1.25rem] leading-[1.3] font-semibold text-primary"
        >
          Conte o que você procura
        </h3>
        <span className="caption-label hidden shrink-0 text-[0.6875rem] text-accent-ink sm:block">
          Leva um minuto
        </span>
      </div>

      <p className="mt-2 text-[0.875rem] leading-relaxed text-text-muted">
        Os campos com <span className="text-primary">*</span> são obrigatórios. O restante ajuda
        Allan a separar plantas e valores compatíveis.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <label
            htmlFor={`${fieldId}-nome`}
            className="block text-[0.875rem] font-semibold text-text-primary"
          >
            Seu nome <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            ref={nomeRef}
            id={`${fieldId}-nome`}
            name="nome"
            type="text"
            autoComplete="name"
            required
            value={nome}
            onChange={(event) => {
              setNome(event.target.value);
              if (errors.nome) setErrors((previous) => ({ ...previous, nome: false }));
            }}
            aria-invalid={errors.nome ? true : undefined}
            aria-describedby={errors.nome ? `${fieldId}-erro-nome` : undefined}
            placeholder="Como você prefere ser chamado"
            className="field mt-1.5"
          />
          {errors.nome && (
            <p
              id={`${fieldId}-erro-nome`}
              role="alert"
              className="mt-1.5 text-[0.8125rem] font-semibold text-primary"
            >
              Informe o seu nome para iniciar a conversa.
            </p>
          )}
        </div>

        <div className="min-w-0 sm:col-span-2">
          <span
            id={`${fieldId}-interesse-label`}
            className="block text-[0.875rem] font-semibold text-text-primary"
          >
            O que você procura <span aria-hidden="true" className="text-primary">*</span>
          </span>
          <div
            role="radiogroup"
            aria-labelledby={`${fieldId}-interesse-label`}
            aria-describedby={errors.interesse ? `${fieldId}-erro-interesse` : undefined}
            aria-invalid={errors.interesse ? true : undefined}
            className="mt-2 flex flex-wrap gap-2"
          >
            {INTEREST_OPTIONS.map((option, index) => {
              const selected = interesse === option;
              return (
                <button
                  key={option}
                  ref={index === 0 ? firstInteresseRef : undefined}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setInteresse(option);
                    if (errors.interesse) {
                      setErrors((previous) => ({ ...previous, interesse: false }));
                    }
                  }}
                  className={cn(
                    "min-h-[40px] cursor-pointer rounded-[4px] border px-3.5 py-2 text-[0.8125rem] font-semibold transition-colors duration-180",
                    selected
                      ? "border-accent bg-accent text-dark shadow-sm"
                      : "border-border bg-background text-text-primary hover:border-primary/60",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {errors.interesse && (
            <p
              id={`${fieldId}-erro-interesse`}
              role="alert"
              className="mt-1.5 text-[0.8125rem] font-semibold text-primary"
            >
              Escolha uma opção para continuar.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-regiao`}
            className="block text-[0.875rem] font-semibold text-text-primary"
          >
            Região, bairro ou praia
          </label>
          <input
            id={`${fieldId}-regiao`}
            name="regiao"
            type="text"
            value={regiao}
            onChange={(event) => setRegiao(event.target.value)}
            placeholder="Ex.: Recife ou litoral sul de PE"
            className="field mt-1.5"
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor={`${fieldId}-prazo`}
            className="block text-[0.875rem] font-semibold text-text-primary"
          >
            Para quando você pensa em começar?
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${fieldId}-prazo`}
              name="prazo"
              value={prazo}
              onChange={(event) => setPrazo(event.target.value)}
              className="field appearance-none pr-10"
            >
              <option value="">Prefiro não dizer agora</option>
              {TIMING_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-text-muted" />
          </div>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <label
            htmlFor={`${fieldId}-recado`}
            className="block text-[0.875rem] font-semibold text-text-primary"
          >
            Quer contar mais alguma coisa?
          </label>
          <textarea
            id={`${fieldId}-recado`}
            name="recado"
            rows={3}
            value={recado}
            onChange={(event) => setRecado(event.target.value)}
            placeholder="Escreva com as suas palavras o perfil de imóvel desejado."
            className="field mt-1.5 resize-y"
          />
        </div>
      </div>

      <button type="submit" className="btn-whatsapp mt-6 w-full py-3.5 text-[0.875rem] sm:py-4 sm:text-[0.9375rem]">
        <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
        <span>Abrir WhatsApp com a minha mensagem</span>
      </button>

      <p className="mt-3 text-center text-[0.75rem] leading-relaxed text-text-muted sm:text-left">
        Ao tocar, o WhatsApp abre com a mensagem escrita para você conferir antes de enviar.
        Nenhum dado é guardado em servidor.{" "}
        <Link to="/privacidade" className="underline underline-offset-4 hover:text-primary">
          Saiba mais sobre privacidade
        </Link>
        .
      </p>

      <AnimatePresence>
        {prepared && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="mt-5 rounded-[4px] border border-border border-l-2 border-l-accent bg-surface-elevated p-5"
          >
            <p className="text-[1.0625rem] font-semibold text-primary">
              Sua mensagem está pronta.
            </p>
            <p className="mt-1.5 text-[0.875rem] leading-relaxed text-text-muted">
              O WhatsApp deve ter aberto em outra aba. Caso não tenha aberto, use o botão abaixo.
            </p>

            <pre className="mt-3 max-h-48 overflow-auto rounded-xl border border-border bg-surface p-3 font-sans text-[0.8125rem] leading-relaxed break-words whitespace-pre-wrap text-text-primary">
              {prepared.message}
            </pre>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={prepared.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp btn-sm"
              >
                Abrir WhatsApp
                <ArrowRightIcon className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={handleCopyPrepared}
                className="btn-secondary btn-sm"
              >
                {copiedMsg ? (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Mensagem copiada
                  </>
                ) : (
                  <>
                    <CopyIcon className="h-4 w-4" />
                    Copiar texto
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "@/lib/router";
import { INTEREST_OPTIONS, TIMING_OPTIONS } from "@/lib/site";
import { buildContactMessage, whatsappUrl } from "@/lib/whatsapp";
import { ArrowDownIcon, ArrowRightIcon, WhatsAppIcon } from "./Icons";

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

  const nomeRef = useRef<HTMLInputElement>(null);
  const interesseRef = useRef<HTMLSelectElement>(null);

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
      interesseRef.current?.focus();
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

    setPrepared({ url, message });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={`${fieldId}-titulo`}
      className="rounded-[1.25rem] border border-line bg-paper p-6 text-ink shadow-soft sm:p-8 lg:p-10"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3
          id={`${fieldId}-titulo`}
          className="font-display text-[1.85rem] leading-none text-forest sm:text-[2.1rem]"
        >
          Conte o que você procura
        </h3>
        <span className="hidden shrink-0 text-[0.68rem] font-medium tracking-[0.16em] text-muted uppercase sm:block">
          Leva um minuto
        </span>
      </div>

      <p className="mt-3 text-[0.88rem] leading-relaxed text-muted">
        Os campos com <span className="text-clay-deep">*</span> são obrigatórios. O restante ajuda
        Allan a preparar a conversa.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-nome`}
            className="block text-[0.82rem] font-medium text-forest"
          >
            Seu nome <span aria-hidden="true" className="text-clay-deep">*</span>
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
            className="field mt-2"
          />
          {errors.nome && (
            <p
              id={`${fieldId}-erro-nome`}
              role="alert"
              className="mt-1.5 text-[0.8rem] font-medium text-clay-deep"
            >
              Informe o seu nome para iniciar a conversa.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${fieldId}-interesse`}
            className="block text-[0.82rem] font-medium text-forest"
          >
            O que você procura <span aria-hidden="true" className="text-clay-deep">*</span>
          </label>
          <div className="relative mt-2">
            <select
              ref={interesseRef}
              id={`${fieldId}-interesse`}
              name="interesse"
              required
              value={interesse}
              onChange={(event) => {
                setInteresse(event.target.value);
                if (errors.interesse) {
                  setErrors((previous) => ({ ...previous, interesse: false }));
                }
              }}
              aria-invalid={errors.interesse ? true : undefined}
              aria-describedby={errors.interesse ? `${fieldId}-erro-interesse` : undefined}
              className="field appearance-none pr-10"
            >
              <option value="">Selecione uma opção</option>
              {INTEREST_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted" />
          </div>
          {errors.interesse && (
            <p
              id={`${fieldId}-erro-interesse`}
              role="alert"
              className="mt-1.5 text-[0.8rem] font-medium text-clay-deep"
            >
              Escolha uma opção para continuar.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${fieldId}-regiao`}
            className="block text-[0.82rem] font-medium text-forest"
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
            className="field mt-2"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-prazo`}
            className="block text-[0.82rem] font-medium text-forest"
          >
            Para quando você pensa em começar?
          </label>
          <div className="relative mt-2">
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
            <ArrowDownIcon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted" />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={`${fieldId}-recado`}
            className="block text-[0.82rem] font-medium text-forest"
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
            className="field mt-2 resize-y"
          />
        </div>
      </div>

      <motion.button
        type="submit"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-cta-action px-6 py-4 text-[0.95rem] font-semibold text-white transition-colors duration-200 hover:bg-cta-action-hover"
      >
        <WhatsAppIcon className="h-[1.05em] w-[1.05em] shrink-0" />
        Abrir o WhatsApp com a minha mensagem
      </motion.button>

      <p className="mt-3 text-center text-[0.78rem] leading-relaxed text-muted sm:text-left">
        Ao clicar, o WhatsApp abre com a mensagem já escrita para você conferir antes de enviar.
        Nenhum dado é guardado em servidor.{" "}
        <Link to="/privacidade" className="underline underline-offset-4 hover:text-forest">
          Saiba mais sobre privacidade
        </Link>
        .
      </p>

      <AnimatePresence>
        {prepared && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 rounded-2xl border border-forest/20 bg-cream p-5"
          >
            <p className="font-display text-[1.45rem] leading-tight text-forest">
              Sua mensagem está pronta.
            </p>
            <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">
              O WhatsApp deve ter aberto em outra aba. Caso não tenha aberto, use o botão abaixo.
            </p>

            <pre className="mt-4 max-h-48 overflow-auto rounded-xl border border-line bg-white/75 p-3 font-sans text-[0.8rem] leading-relaxed break-words whitespace-pre-wrap text-ink/85">
              {prepared.message}
            </pre>

            <a
              href={prepared.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-cta-action px-5 py-2.5 text-[0.88rem] font-semibold text-white transition-colors hover:bg-cta-action-hover"
            >
              Abrir o WhatsApp
              <ArrowRightIcon className="h-4 w-4" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

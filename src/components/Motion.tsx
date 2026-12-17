import { useId, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "motion/react";
import { cn } from "@/utils/cn";
import { PlusIcon } from "./Icons";

/** Curva suave e arquitetônica usada em toda a navegação e revelações. */
export const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Configuração padrão de entrada na tela; usa "some" para nunca travar em telas curtas. */
export const VIEWPORT = { once: true, amount: "some" as const };

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
};

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.26,
  y = 12,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: EASE_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Linha editorial que surge de baixo dentro de uma máscara limpa (ideal para títulos de abertura). */
export function MaskLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={cn("block overflow-hidden pb-[0.06em]", className)}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.26, delay, ease: EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Traço horizontal que se desenha ao entrar na área visível. */
export function RevealLine({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.26, delay, ease: EASE_EXPO }}
      style={{ transformOrigin: "left center" }}
      className={cn("h-px w-full bg-line", className)}
    />
  );
}

/** Contêiner que dispara a entrada em sequência dos filhos StaggerItem. */
export function Stagger({
  children,
  className,
  stagger = 0.08,
  delayChildren = 0.04,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.26, ease: EASE_EXPO },
        },
      }}
      className={cn("min-w-0", className)}
    >
      {children}
    </motion.div>
  );
}

/** Barra fina de progresso de leitura acoplada à base do cabeçalho fixo. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-gradient-to-r from-forest via-clay to-clay-light"
    />
  );
}

/** Item de pergunta frequente com abertura e fechamento suaves. */
export function AccordionItem({
  question,
  answer,
  defaultOpen = false,
}: {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <div className="py-5">
      <button
        type="button"
        id={`${id}-btn`}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full cursor-pointer items-start justify-between gap-6 text-left font-display text-[1.32rem] leading-[1.22] text-forest transition-colors hover:text-clay-deep sm:text-[1.5rem]"
      >
        <span>{question}</span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.26, ease: EASE_EXPO }}
          className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
            open
              ? "border-primary bg-primary text-white"
              : "border-forest/20 text-forest",
          )}
        >
          <PlusIcon className="h-3.5 w-3.5" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_EXPO }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pt-3 pr-8 text-[0.93rem] leading-[1.74] text-muted">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

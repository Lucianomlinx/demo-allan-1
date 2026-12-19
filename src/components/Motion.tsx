import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/utils/cn";
import { ArrowDownIcon } from "./Icons";

/** Curva suave e arquitetônica usada em transições e revelações únicas. */
export const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Entrada única na tela; usa "some" para nunca travar invisível em telas curtas. */
export const VIEWPORT = { once: true, amount: "some" as const };

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
};

/** Entrada de seção com fade + subida sutil uma única vez. */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.46,
  y = 12,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: EASE_EXPO }}
      className={cn("min-w-0", className)}
    >
      {children}
    </motion.div>
  );
}

/** Linha editorial que surge de baixo dentro de uma máscara limpa (uma única vez). */
export function MaskLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={cn("block", className)}>{children}</span>;
  }

  return (
    <span className={cn("block overflow-hidden pb-[0.06em]", className)}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.68, delay, ease: EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Traço horizontal que se desenha ao entrar na área visível (uma única vez). */
export function RevealRule({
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
      transition={{ duration: 0.72, delay, ease: EASE_EXPO }}
      style={{ transformOrigin: "left center" }}
      className={cn("h-px w-full bg-border", className)}
    />
  );
}

/** Contêiner que dispara a entrada em sequência dos filhos StaggerItem. */
export function Stagger({
  children,
  className,
  stagger = 0.06,
  delayChildren = 0.02,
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
          transition: { duration: 0.4, ease: EASE_EXPO },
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
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] bg-accent"
    />
  );
}

/**
 * Imagem de abertura com acomodação cinematográfica única (sem repetição infinita)
 * e leve deslocamento de profundidade acompanhando a rolagem.
 */
export function HeroBackdrop({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? ["0%", "0%"] : ["0%", "5%"]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.img
        src={src}
        alt={alt}
        width={1440}
        height={810}
        fetchPriority="high"
        decoding="async"
        style={{ y }}
        initial={prefersReduced ? false : { scale: 1.07 }}
        animate={{ scale: 1.01 }}
        transition={{ duration: 1.25, ease: EASE_EXPO }}
        className={cn("h-[106%] w-full object-cover will-change-transform", className)}
      />
    </div>
  );
}

/** Contador numérico suave (executa uma única vez ao entrar na tela). */
export function AnimatedCounter({
  to,
  duration = 1.1,
}: {
  to: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const prefersReduced = useReducedMotion();
  const [value, setValue] = useState(prefersReduced ? to : 0);

  useEffect(() => {
    if (prefersReduced) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: EASE_EXPO,
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, to, duration, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

/** Item de pergunta frequente numerado com abertura e fechamento em 240ms. */
export function AccordionItem({
  index,
  question,
  answer,
  defaultOpen = false,
}: {
  index?: number;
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
        className="group flex w-full cursor-pointer items-start justify-between gap-4 text-left sm:gap-6"
      >
        <span className="flex min-w-0 items-baseline gap-3 sm:gap-4">
          {typeof index === "number" && (
            <span className="shrink-0 font-display text-[0.9rem] font-semibold text-accent-ink tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
          <span className="font-sans text-[1.0625rem] leading-[1.35] font-semibold text-text-primary transition-colors duration-200 group-hover:text-primary sm:text-[1.125rem]">
            {question}
          </span>
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22, ease: EASE_EXPO }}
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-200",
            open
              ? "border-primary bg-primary text-accent"
              : "border-border bg-surface text-primary group-hover:border-accent-ink",
          )}
        >
          <ArrowDownIcon className="h-4 w-4" />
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
            <p
              className={cn(
                "max-w-2xl pt-3 pr-8 text-[0.9375rem] leading-[1.65] text-text-muted sm:text-[1rem]",
                typeof index === "number" && "pl-7 sm:pl-9",
              )}
            >
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

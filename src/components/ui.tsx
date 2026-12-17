import type { ReactNode } from "react";
import { motion } from "motion/react";
import { BROKER_PHOTO } from "@/lib/media";
import { cn } from "@/utils/cn";
import { WhatsAppIcon } from "./Icons";
import { EASE_EXPO, VIEWPORT } from "./Motion";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[80rem] px-5 sm:px-8 lg:px-12", className)}>
      {children}
    </div>
  );
}

/** Monograma tipográfico discreto (direção provisória, sem substituir logotipo oficial). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent bg-primary font-display text-[1.05rem] font-semibold leading-none text-white shadow-[var(--shadow-card)]",
        className,
      )}
    >
      AS
    </span>
  );
}

/** Retrato circular reutilizável de Allan Sales com enquadramento fiel. */
export function BrokerAvatar({
  size = "md",
  className,
  alt = "Foto de perfil de Allan Sales",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  alt?: string;
}) {
  const sizes = {
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-14 w-14",
  };

  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full bg-studio ring-2 ring-paper shadow-sm",
        sizes[size],
        className,
      )}
    >
      <img
        src={BROKER_PHOTO}
        alt={alt}
        width={483}
        height={483}
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
    </span>
  );
}

export function Eyebrow({
  number,
  children,
  tone = "light",
}: {
  number: string;
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";

  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[0.66rem] font-medium tracking-[0.2em] uppercase",
        isDark ? "text-cream/72" : "text-clay-deep",
      )}
    >
      <span
        className={cn(
          "font-display text-[1.15rem] leading-none tracking-normal italic",
          isDark ? "text-clay-light" : "text-clay-deep",
        )}
      >
        {number}
      </span>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.24, ease: EASE_EXPO }}
        style={{ transformOrigin: "left center" }}
        className={cn("h-px w-8 shrink-0", isDark ? "bg-clay-light/45" : "bg-clay/50")}
      />
      <span>{children}</span>
    </p>
  );
}

type WhatsAppButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "light" | "outline" | "whats";
  size?: "md" | "lg";
  className?: string;
};

export function WhatsAppButton({
  href,
  children,
  variant = "solid",
  size = "md",
  className,
}: WhatsAppButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2.5 rounded-full font-semibold transition-colors duration-200";
  const sizes = {
    md: "px-5 py-3 text-[0.9rem]",
    lg: "px-6 py-3.5 text-[0.95rem] sm:px-7 sm:py-4 sm:text-base",
  };
  const variants = {
    solid:
      "bg-primary text-white shadow-[var(--shadow-card)] hover:bg-primary-hover",
    light: "bg-white text-primary shadow-sm hover:bg-surface-elevated",
    outline:
      "border border-primary bg-transparent text-primary hover:bg-primary hover:text-white",
    whats:
      "bg-cta-action text-white shadow-[var(--shadow-card)] hover:bg-cta-action-hover",
  };

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.18, ease: EASE_EXPO }}
      className={cn(base, sizes[size], variants[variant], className)}
    >
      <WhatsAppIcon className="h-[1.05em] w-[1.05em] shrink-0" />
      <span>{children}</span>
    </motion.a>
  );
}

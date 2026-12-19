import type { ReactNode } from "react";
import { BROKER_PHOTO } from "@/lib/media";
import { cn } from "@/utils/cn";
import { WhatsAppIcon } from "./Icons";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[76rem] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 lg:px-10",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Monograma provisório AS em moldura quadrada escura com filete dourado. */
export function BrandMark({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? "h-8 w-8 text-[0.82rem]"
      : size === "lg"
        ? "h-11 w-11 text-[1.05rem]"
        : "h-9 w-9 text-[0.9rem]";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-[4px] border border-accent/70 bg-dark font-display leading-none tracking-[-0.02em] text-white",
        dims,
        className,
      )}
    >
      <span className="font-bold">A</span>
      <span className="font-light text-accent">S</span>
    </span>
  );
}

/** Assinatura tipográfica provisória em dois pesos (negrito + leve). */
export function BrandWordmark({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const isDark = tone === "dark";
  return (
    <span
      className={cn(
        "font-display text-[1.2rem] leading-none tracking-[-0.015em] whitespace-nowrap sm:text-[1.35rem]",
        isDark ? "text-white" : "text-text-primary",
        className,
      )}
    >
      <strong className="font-bold">Allan</strong>{" "}
      <span className={cn("font-light", isDark ? "text-white/90" : "text-text-primary/85")}>
        Sales
      </span>
    </span>
  );
}

/** Retrato de Allan Sales em recorte circular limpo com aro dourado fino. */
export function BrokerAvatar({
  size = "md",
  className,
  alt = "Foto de perfil de Allan Sales",
}: {
  size?: "sm" | "md" | "lg" | "xl" | "portrait";
  className?: string;
  alt?: string;
}) {
  const sizes = {
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
    portrait: "h-48 w-48 sm:h-56 sm:w-56",
  };

  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full bg-[#a4a8ac] ring-1 ring-accent/70",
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

/**
 * Etiqueta de seção em caixa alta com filete dourado antes do texto.
 * Usa accent-ink (#805E22) sobre fundo claro e accent (#C89E52) sobre fundo escuro.
 */
export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const isDark = tone === "dark";

  return (
    <p
      className={cn(
        "caption-label flex min-w-0 items-center gap-2.5 text-[0.6875rem] sm:gap-3 sm:text-[0.75rem]",
        isDark ? "text-accent" : "text-accent-ink",
        className,
      )}
    >
      <span aria-hidden="true" className="h-[1.5px] w-6 shrink-0 bg-accent sm:w-7" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

/**
 * Bloco tipográfico assumido quando um imóvel ainda não possui foto cadastrada:
 * fundo escuro obsidiana com o nome em destaque e filete dourado.
 */
export function PropertyMediaFallback({
  title,
  subtitle,
  eyebrow = "Imagem oficial a confirmar",
  compact = false,
  large = false,
  className,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  compact?: boolean;
  large?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "fallback-wine relative flex h-full w-full flex-col justify-end overflow-hidden text-left",
        compact ? "p-3" : large ? "p-5 pt-20 sm:p-8 sm:pt-28" : "p-4 pt-16 sm:p-6 sm:pt-20",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute rounded-[2px] border border-white/10",
          compact ? "inset-2" : "inset-3",
        )}
      />
      <div className="relative">
        <span
          aria-hidden="true"
          className={cn("block h-[1.5px] bg-accent", compact ? "w-5" : "w-8")}
        />
        {!compact && (
          <p className="caption-label mt-2.5 text-[0.6875rem] text-accent">{eyebrow}</p>
        )}
        <p
          className={cn(
            "font-display leading-[1.16] font-semibold tracking-[-0.01em] text-white",
            compact
              ? "mt-1.5 line-clamp-2 text-[0.75rem]"
              : large
                ? "mt-2 text-[1.4rem] sm:text-[1.85rem]"
                : "mt-1.5 line-clamp-2 text-[1.15rem] sm:text-[1.3rem]",
          )}
        >
          {title}
        </p>
        {!compact && subtitle && (
          <p className="mt-1 line-clamp-1 max-w-md text-[0.75rem] leading-relaxed text-text-on-dark-muted">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

type WhatsAppButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "gold" | "whatsapp" | "primary" | "secondary" | "charcoal";
  size?: "sm" | "md";
  className?: string;
};

export function WhatsAppButton({
  href,
  children,
  variant = "gold",
  size = "md",
  className,
}: WhatsAppButtonProps) {
  const variantClass =
    variant === "whatsapp"
      ? "btn-whatsapp"
      : variant === "primary"
        ? "btn-primary"
        : variant === "secondary"
          ? "btn-secondary"
          : variant === "charcoal"
            ? "btn-charcoal"
            : "btn-gold";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(variantClass, size === "sm" && "btn-sm", className)}
    >
      <WhatsAppIcon className={size === "sm" ? "h-4 w-4 shrink-0" : "h-[18px] w-[18px] shrink-0"} />
      <span>{children}</span>
    </a>
  );
}

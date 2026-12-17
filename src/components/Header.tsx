import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { MAIN_NAV, SITE_CONFIG } from "@/config/site";
import { Link, useRouter } from "@/lib/router";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "./Icons";
import { EASE_EXPO, ScrollProgress } from "./Motion";
import { BrandMark, BrokerAvatar } from "./ui";

type HeaderProps = {
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
};

export function Header({ menuOpen, onMenuOpenChange }: HeaderProps) {
  const { location } = useRouter();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 18;
    if (next !== scrolled) setScrolled(next);
  });

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onMenuOpenChange(false);
    }

    function handleResize() {
      if (window.innerWidth >= 1280) onMenuOpenChange(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen, onMenuOpenChange]);

  function isActive(to: string): boolean {
    if (to === "/") return location.pathname === "/" && !location.sectionId;
    if (to === "/imoveis") {
      return location.pathname === "/imoveis" || location.pathname.startsWith("/imoveis/");
    }
    if (to.startsWith("/#")) {
      return location.pathname === "/" && location.sectionId === to.slice(2);
    }
    return location.pathname === to;
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-200",
        scrolled
          ? "border-line bg-paper/92 shadow-[var(--shadow-card)]"
          : "border-line/75 bg-cream/88",
      )}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[80rem] items-center justify-between gap-3 px-4 sm:px-8 xl:h-[80px] xl:px-12">
        <Link
          to="/"
          onClick={() => onMenuOpenChange(false)}
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
          aria-label={`${SITE_CONFIG.brand.name}, ${SITE_CONFIG.brand.role} em ${SITE_CONFIG.brand.regionShort}: ir para o início`}
        >
          <BrandMark className="h-9 w-9 transition-transform duration-200 group-hover:scale-[1.03] sm:h-10 sm:w-10" />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="font-display text-[1.4rem] font-semibold leading-none tracking-[-0.01em] text-primary transition-colors group-hover:text-primary-hover sm:text-[1.65rem] xl:text-[1.8rem]">
              {SITE_CONFIG.brand.name}
              <span className="text-accent-ink">.</span>
            </span>
            <span className="mt-1 text-[0.5rem] font-semibold tracking-[0.12em] whitespace-nowrap text-accent-ink uppercase sm:text-[0.55rem] xl:text-[0.57rem]">
              {SITE_CONFIG.brand.role}
              <span className="hidden sm:inline"> · {SITE_CONFIG.brand.regionShort}</span>
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 rounded-full border border-line/80 bg-paper/75 px-2 py-1.5 backdrop-blur-sm xl:flex"
        >
          {MAIN_NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-[0.84rem] font-medium transition-colors duration-200",
                  active ? "text-cream" : "text-ink/75 hover:text-forest",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-forest"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <motion.a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE_EXPO }}
            className="hidden items-center justify-center gap-2 rounded-full bg-cta-action px-5 py-2.5 text-[0.84rem] font-semibold text-white transition-colors hover:bg-cta-action-hover xl:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Falar no WhatsApp
          </motion.a>

          <button
            type="button"
            onClick={() => onMenuOpenChange(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-paper/80 text-forest transition-colors hover:border-forest hover:bg-paper xl:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? "close" : "open"}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.16, ease: EASE_EXPO }}
                className="inline-flex"
              >
                {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {!menuOpen && <ScrollProgress />}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu-mobile"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.24, ease: EASE_EXPO }}
            className="absolute inset-x-0 top-full flex h-[calc(100dvh-68px)] max-h-[calc(100dvh-68px)] flex-col overflow-y-auto border-t border-line bg-cream px-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-card-hover)] sm:px-8 xl:hidden"
          >
            <p className="py-2.5 text-[0.65rem] font-medium tracking-[0.18em] text-clay-deep uppercase">
              {SITE_CONFIG.brand.specialty} · {SITE_CONFIG.brand.regionShort}
            </p>

            <nav aria-label="Navegação principal no celular" className="flex flex-col">
              {MAIN_NAV.map((item, index) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24, delay: 0.04 + index * 0.045, ease: EASE_EXPO }}
                >
                  <Link
                    to={item.to}
                    onClick={() => onMenuOpenChange(false)}
                    className="block border-b border-line/80 py-3.5 font-display text-[1.7rem] leading-none text-forest transition-colors hover:text-clay-deep"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.24, delay: 0.28, ease: EASE_EXPO }}
              >
                <Link
                  to="/privacidade"
                  onClick={() => onMenuOpenChange(false)}
                  className="block border-b border-line/80 py-3.5 text-[0.95rem] font-medium text-muted transition-colors hover:text-forest"
                >
                  Privacidade
                </Link>
              </motion.div>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.2, ease: EASE_EXPO }}
              className="mt-auto pt-8"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3.5">
                <BrokerAvatar size="md" alt="" />
                <div className="min-w-0">
                  <p className="text-[0.9rem] font-semibold text-forest">
                    {SITE_CONFIG.brand.name}
                  </p>
                  <p className="truncate text-[0.78rem] text-muted">
                    Atendimento direto pelo WhatsApp
                  </p>
                </div>
              </div>

              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMenuOpenChange(false)}
                className="mt-3.5 flex items-center justify-center gap-2.5 rounded-full bg-cta-action px-5 py-3.5 text-[0.92rem] font-semibold text-white"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Falar com Allan no WhatsApp
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

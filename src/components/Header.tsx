import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { MAIN_NAV, SITE_CONFIG } from "@/config/site";
import { Link, useRouter } from "@/lib/router";
import { whatsappUrl } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";
import { CloseIcon, MenuIcon, WhatsAppIcon } from "./Icons";
import { EASE_EXPO, ScrollProgress } from "./Motion";
import { BrandWordmark, BrokerAvatar } from "./ui";

type HeaderProps = {
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
};

export function Header({ menuOpen, onMenuOpenChange }: HeaderProps) {
  const { location } = useRouter();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === "/";
  const transparentOverHero = isHome && !scrolled && !menuOpen;

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== scrolled) setScrolled(next);
  });

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onMenuOpenChange(false);
    }

    function handleResize() {
      if (window.innerWidth >= 1024) onMenuOpenChange(false);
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
        "z-40 w-full transition-[background-color,border-color,box-shadow] duration-250",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        transparentOverHero
          ? "border-b border-transparent bg-gradient-to-b from-dark/75 to-transparent"
          : "border-b border-white/10 bg-dark/94 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md",
      )}
    >
      <div className="site-header-inner mx-auto flex h-[64px] w-full max-w-[76rem] items-center justify-between gap-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 lg:h-[72px] lg:px-10">
        <Link
          to="/"
          onClick={() => onMenuOpenChange(false)}
          className="group flex min-w-0 items-center gap-2.5"
          aria-label={`${SITE_CONFIG.brand.name}, ${SITE_CONFIG.brand.role} em ${SITE_CONFIG.brand.regionShort}: ir para o início`}
        >
          <span
            aria-hidden="true"
            className="h-5 w-[2px] shrink-0 bg-accent transition-transform duration-200 group-hover:scale-y-110"
          />
          <BrandWordmark tone="dark" />
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 lg:flex xl:gap-8">
          {MAIN_NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[0.875rem] font-normal whitespace-nowrap transition-colors duration-200",
                  active ? "font-medium text-accent" : "text-white/85 hover:text-white",
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-accent transition-transform duration-200 ease-out",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-[38px] items-center justify-center gap-2 rounded-[4px] border border-accent/70 bg-accent/10 px-4 py-1.5 text-[0.8125rem] font-semibold whitespace-nowrap text-accent-bright backdrop-blur-sm transition-colors duration-200 hover:border-accent hover:bg-accent hover:text-dark lg:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            WhatsApp
          </a>

          <button
            type="button"
            onClick={() => onMenuOpenChange(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar navegação" : "Abrir navegação"}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[4px] border border-white/20 bg-dark/50 text-white backdrop-blur-sm transition-colors duration-200 hover:border-accent hover:text-accent lg:hidden"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {!menuOpen && !transparentOverHero && <ScrollProgress />}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="menu-mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="mobile-drawer stone-dark absolute inset-x-0 top-full flex h-[calc(100dvh-64px)] max-h-[calc(100dvh-64px)] flex-col overflow-y-auto border-t border-white/10 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] text-white shadow-[0_24px_48px_rgba(0,0,0,0.75)] sm:px-8 lg:hidden"
          >
            <p className="caption-label flex items-center gap-2.5 pb-3 text-[0.6875rem] text-accent">
              <span aria-hidden="true" className="h-[1.5px] w-6 bg-accent" />
              {SITE_CONFIG.brand.regionShort}
            </p>

            <nav aria-label="Navegação no celular" className="flex flex-col">
              {MAIN_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => onMenuOpenChange(false)}
                  className="flex min-h-[50px] items-center border-b border-white/10 py-2.5 font-display text-[1.35rem] leading-tight font-medium text-white transition-colors duration-200 hover:text-accent sm:text-[1.5rem]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/privacidade"
                onClick={() => onMenuOpenChange(false)}
                className="flex min-h-[44px] items-center border-b border-white/10 py-2.5 text-[0.9375rem] text-text-on-dark-muted transition-colors duration-200 hover:text-white"
              >
                Privacidade
              </Link>
              <Link
                to="/admin"
                onClick={() => onMenuOpenChange(false)}
                className="flex min-h-[44px] items-center border-b border-white/10 py-2.5 text-[0.875rem] text-text-on-dark-muted/80 transition-colors duration-200 hover:text-white"
              >
                Área do corretor
              </Link>
            </nav>

            <div className="mt-auto pt-8">
              <div className="flex items-center gap-3 rounded-[4px] border border-white/12 bg-dark-surface p-3.5">
                <BrokerAvatar size="md" alt="" />
                <div className="min-w-0">
                  <p className="text-[0.9375rem] font-semibold text-white">
                    {SITE_CONFIG.brand.name}
                  </p>
                  <p className="truncate text-[0.8125rem] text-text-on-dark-muted">
                    Atendimento direto pelo WhatsApp
                  </p>
                </div>
              </div>

              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onMenuOpenChange(false)}
                className="btn-whatsapp mt-3.5 w-full py-3.5 text-[0.9375rem]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                Falar com Allan no WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

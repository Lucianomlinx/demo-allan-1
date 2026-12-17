import { MAIN_NAV, SITE_CONFIG } from "@/config/site";
import { Link } from "@/lib/router";
import { whatsappUrl } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "./Icons";
import { BrandMark, Container } from "./ui";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-forest-deep pt-14 pb-28 text-cream xl:pt-20 xl:pb-8">

      <Container className="relative">
        <div className="grid gap-10 pb-10 lg:grid-cols-12 lg:gap-8 lg:pb-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <BrandMark className="h-11 w-11 bg-forest text-[1.25rem] ring-cream/15" />
              <div>
                <p className="font-display text-[2.15rem] leading-none text-cream">
                  {SITE_CONFIG.brand.name}
                  <span className="text-clay-light">.</span>
                </p>
                <p className="mt-1.5 text-[0.58rem] font-medium tracking-[0.2em] text-cream/65 uppercase">
                  {SITE_CONFIG.brand.role} · {SITE_CONFIG.brand.specialty}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-pretty text-[0.92rem] leading-[1.7] text-cream/72">
              Atendimento consultivo para quem busca imóveis em {SITE_CONFIG.brand.regionFull}.
            </p>
            <p className="mt-3 max-w-sm text-[0.76rem] leading-relaxed text-cream/55">
              {SITE_CONFIG.brand.independenceNotice}
            </p>
          </div>

          <nav aria-label="Navegação do rodapé" className="lg:col-span-3">
            <p className="text-[0.65rem] font-medium tracking-[0.2em] text-cream/70 uppercase">
              Navegação
            </p>
            <ul className="mt-4 space-y-2.5">
              {MAIN_NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[0.9rem] text-cream/80 underline-offset-4 transition hover:text-cream hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/privacidade"
                  className="text-[0.9rem] text-cream/80 underline-offset-4 transition hover:text-cream hover:underline"
                >
                  Privacidade
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-[0.84rem] text-cream/60 underline-offset-4 transition hover:text-cream hover:underline"
                >
                  Área do corretor
                </Link>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="text-[0.65rem] font-medium tracking-[0.2em] text-cream/70 uppercase">
              Atendimento
            </p>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-cream/80">
              {SITE_CONFIG.brand.regionFull}.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 text-[0.92rem] font-medium text-cream underline decoration-clay-light/60 underline-offset-[6px] transition hover:decoration-cream"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {SITE_CONFIG.contact.whatsappDisplay}
              </a>
              <a
                href={SITE_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 text-[0.9rem] text-cream/80 underline-offset-4 transition hover:text-cream hover:underline"
              >
                <InstagramIcon className="h-4 w-4" />
                {SITE_CONFIG.contact.instagramHandle}
              </a>
            </div>
            <p className="mt-4 text-[0.74rem] leading-relaxed text-cream/55">
              {SITE_CONFIG.credentials.creci.publicFallback}.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/12 py-6 text-[0.74rem] leading-relaxed text-cream/60 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p>
              © {year} {SITE_CONFIG.brand.name} · {SITE_CONFIG.brand.role} ·{" "}
              {SITE_CONFIG.brand.regionShort}
            </p>
            <p className="max-w-xl text-[0.7rem] text-cream/50">
              {SITE_CONFIG.credits.photosSummary}
            </p>
          </div>

          <p className="shrink-0 text-[0.72rem]">
            <a
              href={SITE_CONFIG.credits.developerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cream/65 underline decoration-cream/25 underline-offset-4 transition hover:text-cream hover:decoration-cream/60"
            >
              Desenvolvido por {SITE_CONFIG.credits.developerName}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}

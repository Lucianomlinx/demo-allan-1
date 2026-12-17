import { whatsappUrlAbout } from "@/lib/whatsapp";
import { InfoIcon, WhatsAppIcon } from "./Icons";

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      className="flex flex-col gap-3 rounded-2xl border border-dashed border-clay/60 bg-paper px-4 py-3.5 text-[0.82rem] leading-relaxed text-ink/85 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-start gap-2.5">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay-deep" />
        <p>
          <strong className="font-semibold text-forest">Vitrine em demonstração:</strong>{" "}
          <span className="sm:hidden">fotos, preços e medidas são exemplos, não ofertas reais.</span>
          <span className="hidden sm:inline">{compact
            ? "as fotos mostram ambientes de referência e não pertencem aos imóveis exibidos. Valores, áreas e características são exemplos; nenhum registro é uma oferta real."
            : "as fotos mostram ambientes de referência e não pertencem aos imóveis exibidos. Valores, áreas, características e disponibilidade são apenas exemplos para apresentar o site. Consulte Allan Sales para receber opções reais."}</span>
        </p>
      </div>
      <a
        href={whatsappUrlAbout("Quero receber os imóveis reais disponíveis no momento.")}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-cta-action px-4 py-2 text-[0.76rem] font-semibold text-white transition-colors duration-200 hover:bg-cta-action-hover sm:self-center"
      >
        <WhatsAppIcon className="h-3.5 w-3.5" />
        Pedir opções reais
      </a>
    </div>
  );
}

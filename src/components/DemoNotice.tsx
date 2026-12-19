import { whatsappUrlAbout } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";
import { ShieldCheckIcon, WhatsAppIcon } from "./Icons";

export function DemoNotice({
  compact = false,
  tone = "light",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";

  return (
    <div
      role="note"
      className={cn(
        "flex flex-col gap-3 rounded-[4px] border border-l-2 border-l-accent px-4 py-3 text-[0.8125rem] leading-relaxed sm:flex-row sm:items-center sm:justify-between sm:px-5",
        isDark
          ? "border-white/12 bg-dark-surface text-text-on-dark-muted"
          : "border-border bg-surface text-text-muted",
      )}
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheckIcon
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0",
            isDark ? "text-accent" : "text-accent-ink",
          )}
        />
        <p>
          <strong className={cn("font-semibold", isDark ? "text-white" : "text-text-primary")}>
            Vitrine em demonstração:
          </strong>{" "}
          {compact
            ? "as imagens, valores (venda, condomínio e IPTU) e medidas são ilustrativos até a confirmação dos empreendimentos reais de Allan Sales."
            : "os registros marcados como demonstração trazem imagens, valores (venda, condomínio e IPTU) e medidas ilustrativos para apresentar o catálogo. Nenhum deles representa oferta real ou disponibilidade vigente. Consulte Allan Sales para receber opções reais."}
        </p>
      </div>
      <a
        href={whatsappUrlAbout("Quero receber os empreendimentos reais disponíveis no momento.")}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "shrink-0 self-start sm:self-center",
          isDark ? "btn-charcoal btn-sm" : "btn-secondary btn-sm",
        )}
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        Pedir opções reais
      </a>
    </div>
  );
}

import { AnimatePresence, motion } from "motion/react";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";
import { EASE_EXPO } from "./Motion";

/**
 * Barra fixa de WhatsApp no celular e tablet (no computador o botão já fica
 * visível permanentemente no cabeçalho). Fica oculta com o menu aberto ou em /admin.
 */
export function WhatsAppFloat({
  hidden = false,
  href,
  label = "Falar com Allan no WhatsApp",
}: {
  hidden?: boolean;
  href?: string;
  label?: string;
}) {
  const targetHref = href ?? whatsappUrl();

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 72, opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_EXPO }}
          className="mobile-wa-bar fixed inset-x-0 bottom-0 z-50 border-t border-white/12 bg-dark/94 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] pl-[max(0.85rem,env(safe-area-inset-left))] pr-[max(0.85rem,env(safe-area-inset-right))] shadow-[0_-12px_28px_-14px_rgba(0,0,0,0.65)] backdrop-blur-md lg:hidden"
        >
          <a
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-wa-btn btn-whatsapp mx-auto flex h-[2.95rem] w-full max-w-md px-4 text-[0.84rem] whitespace-nowrap min-[360px]:text-[0.9375rem]"
          >
            <WhatsAppIcon className="h-[18px] w-[18px] shrink-0" />
            {label}
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

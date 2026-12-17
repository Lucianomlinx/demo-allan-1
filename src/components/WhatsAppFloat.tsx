import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { whatsappUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";
import { EASE_EXPO } from "./Motion";

/**
 * Barra fixa de WhatsApp no celular e tablet (no computador o botão já fica
 * visível permanentemente no cabeçalho fixo, sem sobrepor formulários ou rodapé).
 * Fica oculta quando o menu do celular está aberto ou na área do corretor.
 */
export function WhatsAppFloat({ hidden = false }: { hidden?: boolean }) {
  const href = whatsappUrl();
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const isField = (element: Element | null) =>
      element?.matches("input, textarea, select, [contenteditable='true']") ?? false;
    let frame = 0;
    setEditing(isField(document.activeElement));
    const onFocusIn = () => setEditing(isField(document.activeElement));
    const onFocusOut = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setEditing(isField(document.activeElement)));
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <AnimatePresence>
      {!hidden && !editing && (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.26, ease: EASE_EXPO }}
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-paper/95 px-4 pt-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] shadow-[var(--shadow-card)] backdrop-blur-md xl:hidden"
        >
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[3.2rem] w-full items-center justify-center gap-2.5 rounded-full bg-cta-action px-5 text-[0.94rem] font-semibold text-white shadow-[var(--shadow-card)] transition active:scale-[0.99]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Falar com Allan no WhatsApp
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect } from "react";
import { SITE_CONFIG } from "@/config/site";

export function useDocumentMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", description ?? SITE_CONFIG.seo.defaultDescription);
    }
  }, [title, description]);
}

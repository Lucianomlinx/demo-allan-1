import allanPerfil from "@/assets/img/allan-perfil.webp";
import recifeOrla from "@/assets/img/recife-orla.webp";
import recifeRio from "@/assets/img/recife-rio.webp";
import portoGalinhas from "@/assets/img/porto-galinhas.webp";

/** Retrato provisório do perfil comercial público do Allan. */
export const BROKER_PHOTO = allanPerfil;
export const REGION_IMAGES = { recifeOrla, recifeRio, portoGalinhas } as const;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_INPUT_BYTES = 6 * 1024 * 1024;
const MAX_DIMENSION = 1080;

/**
 * Valida e reduz uma imagem enviada pelo navegador para salvar localmente
 * no modo de demonstração da área do corretor.
 */
export async function compressImageFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Formato não aceito. Envie um arquivo JPG, PNG ou WebP.");
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("A imagem passa de 6 MB. Escolha um arquivo menor.");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo selecionado."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("O arquivo não parece ser uma imagem válida."));
    element.src = rawDataUrl;
  });

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("O navegador não conseguiu preparar a imagem.");
  }

  ctx.drawImage(img, 0, 0, width, height);

  const webp = canvas.toDataURL("image/webp", 0.72);
  if (webp.startsWith("data:image/webp")) {
    return webp;
  }

  return canvas.toDataURL("image/jpeg", 0.78);
}

/** Valida e converte endereço de vídeo (YouTube ou Vimeo) para incorporação segura. */
export function resolveVideoEmbed(url: string | undefined): {
  kind: "iframe" | "invalid" | "none";
  src?: string;
} {
  if (!url || !url.trim()) return { kind: "none" };

  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return { kind: "invalid" };

    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = parsed.searchParams.get("v");
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
      const match = parsed.pathname.match(/^\/(embed|shorts)\/([a-zA-Z0-9_-]{6,20})/);
      if (match) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${match[2]}` };
      }
    }

    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "");
      if (/^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
      }
    }

    if (host === "vimeo.com") {
      const match = parsed.pathname.match(/^\/(\d{6,14})/);
      if (match) {
        return { kind: "iframe", src: `https://player.vimeo.com/video/${match[1]}` };
      }
    }

    return { kind: "invalid" };
  } catch {
    return { kind: "invalid" };
  }
}

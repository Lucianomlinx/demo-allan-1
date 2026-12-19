import allanPerfil from "@/assets/img/allan-perfil.webp";
import allanRecorte from "@/assets/img/allan-recorte.webp";
import demoComercial from "@/assets/img/demo-comercial.webp";
import demoCompacto from "@/assets/img/demo-compacto.webp";
import demoCozinha from "@/assets/img/demo-cozinha.webp";
import demoLitoralSul from "@/assets/img/demo-litoral-sul.webp";
import demoPronto from "@/assets/img/demo-pronto.webp";
import demoReuniao from "@/assets/img/demo-reuniao.webp";
import demoSala from "@/assets/img/demo-sala.webp";
import demoSuite from "@/assets/img/demo-suite.webp";
import demoZonaNorte from "@/assets/img/demo-zona-norte.webp";
import demoZonaSul from "@/assets/img/demo-zona-sul.webp";
import portoGalinhas from "@/assets/img/porto-galinhas.webp";
import recifeAbertura from "@/assets/img/recife-abertura.webp";
import recifeOrla from "@/assets/img/recife-orla.webp";
import recifePorDoSol from "@/assets/img/recife-por-do-sol.webp";
import recifeRio from "@/assets/img/recife-rio.webp";

/** Foto real do perfil comercial de Allan Sales (483x483 WebP, salva localmente). */
export const BROKER_PHOTO = allanPerfil;

/** Recorte com fundo transparente do retrato real de Allan Sales (560x560 WebP). */
export const BROKER_CUTOUT = allanRecorte;

/**
 * Acervo local otimizado em WebP:
 * - 5 imagens regionais de Pernambuco (incluindo a abertura aérea ao entardecer);
 * - 10 imagens ilustrativas para demonstração dos empreendimentos.
 * Empreendimentos sem foto cadastrada continuam exibindo o bloco tipográfico vinho e dourado.
 */
export const STOCK_IMAGES = {
  recifeAbertura,
  recifeOrla,
  recifePorDoSol,
  recifeRio,
  portoGalinhas,
  demoZonaSul,
  demoComercial,
  demoReuniao,
  demoLitoralSul,
  demoZonaNorte,
  demoCompacto,
  demoPronto,
  demoSuite,
  demoCozinha,
  demoSala,
} as const;

export const STOCK_LIBRARY = [
  {
    key: "demoZonaSul",
    label: "Sala e varanda · vista mar",
    src: demoZonaSul,
    alt: "Sala ampla e varanda com teto de madeira voltadas para o mar. Imagem ilustrativa.",
  },
  {
    key: "demoComercial",
    label: "Sala comercial com vidro",
    src: demoComercial,
    alt: "Sala comercial com painel ripado de madeira, divisória de vidro e vista urbana. Imagem ilustrativa.",
  },
  {
    key: "demoReuniao",
    label: "Sala de reuniões panorâmica",
    src: demoReuniao,
    alt: "Sala de reuniões com mesa em pedra clara, painel de madeira e janelas amplas voltadas para o mar e o rio ao entardecer. Imagem ilustrativa.",
  },
  {
    key: "demoLitoralSul",
    label: "Piscina e coqueiros · litoral",
    src: demoLitoralSul,
    alt: "Área de piscina com espreguiçadeiras e coqueiros junto à praia. Imagem ilustrativa.",
  },
  {
    key: "demoZonaNorte",
    label: "Sala ampla voltada para árvores",
    src: demoZonaNorte,
    alt: "Sala de estar e jantar ampla com grandes portas voltadas para copas de árvores. Imagem ilustrativa.",
  },
  {
    key: "demoCompacto",
    label: "Apartamento compacto integrado",
    src: demoCompacto,
    alt: "Apartamento compacto com marcenaria em madeira, sofá claro e varanda com plantas. Imagem ilustrativa.",
  },
  {
    key: "demoPronto",
    label: "Sala integrada com varanda",
    src: demoPronto,
    alt: "Sala de estar e jantar ampla com teto de madeira ripada e varanda voltada para o mar ao entardecer. Imagem ilustrativa.",
  },
  {
    key: "demoSuite",
    label: "Suíte em tons neutros",
    src: demoSuite,
    alt: "Suíte com cabeceira estofada, cortinas leves e banheiro envidraçado ao fundo. Imagem ilustrativa.",
  },
  {
    key: "demoCozinha",
    label: "Cozinha em madeira e pedra",
    src: demoCozinha,
    alt: "Cozinha integrada com mesa de madeira e armários em tons quentes. Imagem ilustrativa.",
  },
  {
    key: "demoSala",
    label: "Sala integrada com bancada",
    src: demoSala,
    alt: "Sala contemporânea com revestimento amadeirado, bancada e cortinas claras. Imagem ilustrativa.",
  },
  {
    key: "recifeAbertura",
    label: "Orla do Recife ao entardecer",
    src: recifeAbertura,
    alt: "Vista aérea ilustrativa da orla do Recife, recifes e rio ao entardecer com prédios iluminados.",
  },
  {
    key: "recifeOrla",
    label: "Orla do Recife",
    src: recifeOrla,
    alt: "Vista panorâmica dos prédios da orla do Recife com o mar ao fundo.",
  },
  {
    key: "recifeRio",
    label: "Área central e rio do Recife",
    src: recifeRio,
    alt: "Arquitetura às margens da água no Recife sob céu parcialmente nublado.",
  },
  {
    key: "recifePorDoSol",
    label: "Pôr do sol no Recife",
    src: recifePorDoSol,
    alt: "Pôr do sol refletido na água no Recife, com prédios ao fundo.",
  },
  {
    key: "portoGalinhas",
    label: "Litoral sul · Porto de Galinhas",
    src: portoGalinhas,
    alt: "Jangadas na praia de Porto de Galinhas, no litoral sul de Pernambuco, ao entardecer.",
  },
] as const;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_INPUT_BYTES = 6 * 1024 * 1024;
const MAX_DIMENSION = 1280;

/**
 * Valida e reduz uma imagem enviada pelo navegador para salvar localmente
 * no painel administrativo.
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

  const webp = canvas.toDataURL("image/webp", 0.76);
  if (webp.startsWith("data:image/webp")) {
    return webp;
  }

  return canvas.toDataURL("image/jpeg", 0.8);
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

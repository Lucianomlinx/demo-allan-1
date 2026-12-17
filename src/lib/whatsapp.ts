import { SITE_CONFIG } from "@/config/site";
import { REGION_LABELS, type Property } from "@/types/property";

export const WHATSAPP_NUMBER = SITE_CONFIG.contact.whatsappNumber;
export const WHATSAPP_DISPLAY = SITE_CONFIG.contact.whatsappDisplay;
export const BASE_MESSAGE = SITE_CONFIG.contact.whatsappBaseMessage;

export type ContactData = {
  nome: string;
  interesse: string;
  regiao: string;
  prazo: string;
  recado: string;
};

export type VisitScheduleData = {
  nome: string;
  data: string;
  turno: string;
  formato: string;
  recado: string;
};

/** Monta o endereço do WhatsApp com a mensagem já preenchida. */
export function whatsappUrl(message: string = BASE_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Mensagem geral somada a um assunto específico. */
export function whatsappUrlAbout(subject: string): string {
  return whatsappUrl(`${BASE_MESSAGE}. ${subject.trim()}`);
}

/** Mensagem montada a partir do formulário de contato principal. */
export function buildContactMessage(data: ContactData): string {
  const lines = [BASE_MESSAGE, `Meu nome é ${data.nome.trim()}.`, `Assunto: ${data.interesse}.`];

  const regiao = data.regiao.trim();
  if (regiao) lines.push(`Região de interesse: ${regiao}.`);

  if (data.prazo) lines.push(`Para quando: ${data.prazo}.`);

  const recado = data.recado.trim();
  if (recado) lines.push(`Recado: ${recado}`);

  return lines.join("\n");
}

/** Mensagem de interesse para um imóvel específico do catálogo. */
export function buildPropertyMessage(property: Property, customNote?: string, senderName?: string): string {
  const region = REGION_LABELS[property.region];
  const lines = [
    BASE_MESSAGE,
    `Referência consultada: ${property.title} (${region}).`,
  ];

  if (property.isDemo) {
    lines.push("Sei que este registro é um exemplo de demonstração e quero conhecer opções reais parecidas.");
  }

  if (senderName?.trim()) {
    lines.push(`Meu nome é ${senderName.trim()}.`);
  }

  if (customNote?.trim()) {
    lines.push(`Mensagem: ${customNote.trim()}`);
  }

  return lines.join("\n");
}

export function whatsappUrlForProperty(
  property: Property,
  customNote?: string,
  senderName?: string,
): string {
  return whatsappUrl(buildPropertyMessage(property, customNote, senderName));
}

/** Mensagem de agendamento de visita ou apresentação para um imóvel. */
export function buildVisitMessage(property: Property, schedule: VisitScheduleData): string {
  const region = REGION_LABELS[property.region];
  const formattedDate = schedule.data ? formatIsoDate(schedule.data) : "";
  const lines = [
    BASE_MESSAGE,
    `Gostaria de combinar uma visita ou apresentação.`,
    `Referência: ${property.title} (${region}).`,
    `Meu nome é ${schedule.nome.trim()}.`,
  ];

  if (formattedDate) lines.push(`Data sugerida: ${formattedDate}.`);
  if (schedule.turno) lines.push(`Período de preferência: ${schedule.turno}.`);
  if (schedule.formato) lines.push(`Formato: ${schedule.formato}.`);

  if (property.isDemo) {
    lines.push("Entendo que a ficha é demonstrativa e quero alinhar opções reais disponíveis.");
  }

  if (schedule.recado.trim()) {
    lines.push(`Observação: ${schedule.recado.trim()}`);
  }

  return lines.join("\n");
}

export function whatsappUrlForVisit(property: Property, schedule: VisitScheduleData): string {
  return whatsappUrl(buildVisitMessage(property, schedule));
}

function formatIsoDate(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Controle de entrada da área do corretor.
 * Nenhuma senha padrão ou segredo é embutido no código.
 * Caso VITE_ADMIN_ACCESS_HASH (SHA-256 em hexadecimal) seja informado na compilação,
 * a entrada exige a chave correspondente. Caso contrário, apenas o modo de demonstração
 * local (salvo somente no navegador) fica disponível.
 */

const SESSION_KEY = "allan-sales:sessao-corretor";
const CONFIGURED_HASH = (import.meta.env.VITE_ADMIN_ACCESS_HASH ?? "").trim().toLowerCase();

export type AdminSessionMode = "locked" | "configured" | "demo";

export function isAccessHashConfigured(): boolean {
  return /^[a-f0-9]{64}$/.test(CONFIGURED_HASH);
}

export function readAdminSession(): AdminSessionMode {
  try {
    const stored = window.sessionStorage.getItem(SESSION_KEY);
    if (stored === "configured" && isAccessHashConfigured()) return "configured";
    if (stored === "demo" && !isAccessHashConfigured()) return "demo";
  } catch {
    // Sem efeito se a sessão estiver indisponível.
  }
  return "locked";
}

export function startDemoSession(): void {
  if (isAccessHashConfigured()) return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, "demo");
  } catch {
    // Ignora falha de sessão.
  }
}

export function clearAdminSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignora falha de sessão.
  }
}

export async function verifyAccessPassphrase(passphrase: string): Promise<boolean> {
  if (!isAccessHashConfigured()) return false;
  const trimmed = passphrase.trim();
  if (!trimmed || !window.crypto?.subtle) return false;

  const encoded = new TextEncoder().encode(trimmed);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  if (hex === CONFIGURED_HASH) {
    try {
      window.sessionStorage.setItem(SESSION_KEY, "configured");
    } catch {
      // Ignora falha de sessão.
    }
    return true;
  }

  return false;
}

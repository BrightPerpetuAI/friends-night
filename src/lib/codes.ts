import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatInviteCode(compact: string): string {
  if (compact.startsWith("HOME") && compact.length > 4) {
    return `HOME-${compact.slice(4)}`;
  }
  return compact;
}

export function generateInviteCode(): string {
  const bytes = randomBytes(4);
  let tail = "";
  for (const byte of bytes) {
    tail += ALPHABET[byte % ALPHABET.length];
  }
  return `HOME-${tail}`;
}

export function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

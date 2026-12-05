import { isFutureDay, isoDate, parseDay } from "@/lib/dates";

export type SitInput = {
  satOn: Date;
  planned: number;
  sat: number;
  worryBefore: number;
  worryAfter: number;
  note: string;
};

function whole(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

export function parseSit(formData: FormData): { ok: true; data: SitInput } | { ok: false; error: string } {
  const satOn = parseDay(String(formData.get("satOn") || ""));
  const planned = whole(String(formData.get("planned") ?? "").trim(), 1, 240);
  const sat = whole(String(formData.get("sat") ?? "").trim(), 0, 240);
  const worryBefore = whole(String(formData.get("worryBefore") ?? "").trim(), 0, 10);
  const worryAfter = whole(String(formData.get("worryAfter") ?? "").trim(), 0, 10);
  const note = String(formData.get("note") || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);

  if (!satOn) return { ok: false, error: "Enter the day you sat." };
  if (isFutureDay(satOn)) return { ok: false, error: "A sit cannot be dated in the future." };
  if (planned == null) return { ok: false, error: "Planned minutes must be a whole number from 1 to 240." };
  if (sat == null) return { ok: false, error: "Minutes sat must be a whole number from 0 to 240." };
  if (worryBefore == null || worryAfter == null) {
    return { ok: false, error: "Worry before and worry after must be whole numbers from 0 to 10." };
  }

  return { ok: true, data: { satOn, planned, sat, worryBefore, worryAfter, note } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "")
    .trim()
    .slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/dashboard";
  }
  return value;
}

export function dayValue(date: Date) {
  return isoDate(date);
}

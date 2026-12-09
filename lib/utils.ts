export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const egpFormatter = new Intl.NumberFormat("en-EG", {
  maximumFractionDigits: 0,
});

/** Formats a numeric price as "EGP 620" (whole pounds, Egyptian locale). */
export function formatPrice(amount: number): string {
  return `EGP ${egpFormatter.format(Math.round(amount))}`;
}

/** Splits a user price string ("EGP 620", "1,200") into a number, or null. */
export function parsePrice(input: string | undefined | null): number | null {
  if (!input) return null;
  const cleaned = input.replace(/[^\d.]/g, "");
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** Normalises an Egyptian mobile number to international form when possible. */
export function normalisePhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+20")) return digits;
  if (digits.startsWith("20")) return `+${digits}`;
  if (digits.startsWith("0")) return `+20${digits.slice(1)}`;
  return digits;
}

/** Last-4 display helper so order summaries never leak full phone numbers. */
export function maskPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  return `•••• ${digits.slice(-4)}`;
}

export function formatDate(
  value: string | Date | undefined | null,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-EG", options).format(date);
}

export function formatDateTime(value: string | Date | undefined | null): string {
  return formatDate(value, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

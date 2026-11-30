export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function fullName(a?: { honorific?: string; name?: string } | null) {
  return [a?.honorific, a?.name].filter(Boolean).join(" ");
}

/** Extracts the 11-character video id from any common YouTube URL. */
export function youtubeId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/live\/|\/shorts\/)([\w-]{11})/);
  return match ? match[1] : null;
}

/** Normalises a Nigerian number (0816…, +234816…, 234816…) to wa.me format. */
export function toWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  return digits;
}

export function whatsAppLink(number: string, text: string) {
  return `https://wa.me/${toWhatsAppNumber(number)}?text=${encodeURIComponent(text)}`;
}

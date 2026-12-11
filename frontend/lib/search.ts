import type { Hours, Medicine } from "./data";

export function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]; dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** Typo-tolerant match across brand, generic and aliases. */
export function matchMedicines(query: string, meds: Medicine[]): Medicine[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return meds.filter((m) => {
    const words = [m.brand, m.generic, ...(m.aliases ?? [])].flatMap((s) => [s.toLowerCase(), ...s.toLowerCase().split(/[\s/]+/)]);
    return words.some((w) => w.includes(q) || (q.length >= 4 && levenshtein(q, w.slice(0, q.length + 1)) <= (q.length > 6 ? 2 : 1)) || levenshtein(q, w) <= (q.length > 6 ? 2 : 1));
  });
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function isOpenNow(h: Hours, now = new Date()) {
  if (h.is24) return true;
  const mins = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = h.open.split(":").map(Number);
  const [ch, cm] = h.close.split(":").map(Number);
  return mins >= oh * 60 + om && mins < ch * 60 + cm;
}

export const STALE_DAYS = 7;
export function isStale(updatedAt: string, now = Date.now()) {
  return now - new Date(updatedAt).getTime() > STALE_DAYS * 86400_000;
}

export const REVIEW_COOLDOWN_DAYS = 30;
export function canReview(lastReviewAt: string | undefined, now = Date.now()) {
  return !lastReviewAt || now - new Date(lastReviewAt).getTime() >= REVIEW_COOLDOWN_DAYS * 86400_000;
}

export function timeAgo(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export interface CsvRow { name: string; price: number; inStock: boolean }
export function parseInventoryCsv(text: string): { rows: CsvRow[]; errors: string[] } {
  const lines = text.trim().split(/\r?\n/).slice(1);
  const rows: CsvRow[] = [], errors: string[] = [];
  lines.forEach((line, i) => {
    const [name, price, stock] = line.split(",").map((s) => s?.trim());
    const p = Number(price);
    if (!name) errors.push(`Row ${i + 2}: missing medicine name`);
    else if (!price || isNaN(p) || p <= 0) errors.push(`Row ${i + 2}: invalid price "${price ?? ""}"`);
    else rows.push({ name, price: p, inStock: !/^(no|false|0|out)$/i.test(stock ?? "yes") });
  });
  return { rows, errors };
}

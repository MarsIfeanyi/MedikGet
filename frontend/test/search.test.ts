import { describe, it, expect } from "vitest";
import { matchMedicines, isOpenNow, isStale, canReview, parseInventoryCsv } from "@/lib/search";
import { seedMedicines } from "@/lib/data";

describe("MedikGet rules", () => {
  it("search tolerates typos and generic names", () => {
    expect(matchMedicines("panadl", seedMedicines).map((m) => m.id)).toContain("m1");
    expect(matchMedicines("paracetamol", seedMedicines).map((m) => m.id)).toEqual(expect.arrayContaining(["m1", "m11"]));
  });
  it("24-hour pharmacies are always open; others respect hours", () => {
    expect(isOpenNow({ open: "00:00", close: "23:59", is24: true }, new Date(2026, 0, 1, 3))).toBe(true);
    expect(isOpenNow({ open: "08:00", close: "21:00", is24: false }, new Date(2026, 0, 1, 22))).toBe(false);
  });
  it("listings older than 7 days are outdated", () => {
    const now = Date.now();
    expect(isStale(new Date(now - 8 * 86400_000).toISOString(), now)).toBe(true);
    expect(isStale(new Date(now - 6 * 86400_000).toISOString(), now)).toBe(false);
  });
  it("one review per pharmacy per 30 days", () => {
    const now = Date.now();
    expect(canReview(new Date(now - 10 * 86400_000).toISOString(), now)).toBe(false);
    expect(canReview(new Date(now - 31 * 86400_000).toISOString(), now)).toBe(true);
  });
  it("CSV import reports row errors and keeps valid rows", () => {
    const r = parseInventoryCsv("name,price,in_stock\nPanadol,600,yes\nFlagyl,abc,yes");
    expect(r.rows).toHaveLength(1);
    expect(r.errors[0]).toContain("Row 3");
  });
});

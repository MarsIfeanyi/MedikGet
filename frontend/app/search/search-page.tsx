"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock, Flag, MapPin, PackageX } from "lucide-react";
import { toast } from "sonner";
import { useStore, ratingOf } from "@/lib/store";
import { AREAS } from "@/lib/data";
import { distanceKm, isOpenNow, isStale, matchMedicines, naira, timeAgo } from "@/lib/search";
import { SearchBar } from "@/components/SearchBar";
import { Pill, Stars } from "@/components/bits";
import { Button } from "@/components/ui/button";

interface S { q?: string; area?: string; sort?: "distance" | "price" | "rating"; open?: boolean }

export function SearchPage() {
  const router = useRouter();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const area = params.get("area") ?? "Ikeja";
  const sortParam = params.get("sort");
  const sort: NonNullable<S["sort"]> = sortParam === "price" || sortParam === "rating" ? sortParam : "distance";
  const open = params.get("open") === "true" ? true : undefined;
  const store = useStore();
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (area === "my-location" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((p) => setGeo({ lat: p.coords.latitude, lng: p.coords.longitude }), () => toast.error("Couldn't get your location — using Ikeja."));
    }
  }, [area]);
  const origin = area === "my-location" ? geo ?? AREAS.Ikeja : AREAS[area] ?? AREAS.Ikeja;

  const meds = useMemo(() => matchMedicines(q, store.medicines), [q, store.medicines]);
  const results = useMemo(() => {
    const ids = new Set(meds.map((m) => m.id));
    const approved = new Map(store.pharmacies.filter((p) => p.status === "approved").map((p) => [p.id, p]));
    let rows = store.inventory.filter((i) => ids.has(i.medicineId) && approved.has(i.pharmacyId)).map((i) => {
      const p = approved.get(i.pharmacyId)!;
      return { item: i, p, med: store.medicines.find((m) => m.id === i.medicineId)!, km: distanceKm(origin, p), open: isOpenNow(p.hours), rating: ratingOf(store.reviews, p.id) };
    });
    if (open) rows = rows.filter((r) => r.open);
    rows.sort((a, b) => (a.item.inStock === b.item.inStock ? 0 : a.item.inStock ? -1 : 1) ||
      (sort === "price" ? a.item.price - b.item.price : sort === "rating" ? b.rating.avg - a.rating.avg : a.km - b.km));
    return rows;
  }, [meds, store.inventory, store.pharmacies, store.reviews, store.medicines, origin, sort, open]);

  useEffect(() => {
    if (q) store.logSearch(q, area, results.filter((r) => r.item.inStock).length);
    // Log once per query/area change, not on every store update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, area]);

  const set = (patch: Partial<S>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) next.delete(k);
      else next.set(k, String(v));
    }
    router.push(`/search?${next.toString()}`);
  };

  return (
    <div className="container-page py-8">
      <SearchBar key={q + area} initialQ={q} initialArea={area} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {q ? <><span className="font-semibold text-foreground">{results.filter((r) => r.item.inStock).length}</span> pharmacies have <span className="font-semibold text-foreground">"{q}"</span> in stock near {area === "my-location" ? "you" : area}</> : "Type a medicine name to begin."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant={open ? "teal" : "outline"} onClick={() => set({ open: open ? undefined : true })} aria-pressed={!!open}><Clock /> Open now</Button>
          <div className="flex rounded-lg border border-border bg-card p-0.5 text-xs font-semibold" role="group" aria-label="Sort by">
            {(["distance", "price", "rating"] as const).map((k) => (
              <button key={k} onClick={() => set({ sort: k === "distance" ? undefined : k })} aria-pressed={sort === k}
                className={`rounded-md px-3 py-1.5 capitalize ${sort === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"}`}>{k}</button>
            ))}
          </div>
        </div>
      </div>

      {meds.length > 0 && <p className="mt-3 text-xs text-muted-foreground">Matched: {meds.map((m) => `${m.brand} (${m.generic} ${m.strength} ${m.form})`).join(" · ")}</p>}

      <div className="mt-6 grid gap-4">
        {q && results.length === 0 && (
          <div className="surface flex flex-col items-center gap-3 p-12 text-center">
            <PackageX className="h-10 w-10 text-muted-foreground" />
            <h2 className="text-xl font-semibold">No pharmacies found</h2>
            <p className="max-w-md text-sm text-muted-foreground">We've noted this search so we can bring more pharmacies on board. Try a generic name, another area, or turn off "Open now".</p>
          </div>
        )}
        {results.map(({ item, p, med, km, open: isOpen, rating }) => (
          <article key={item.id} className={`surface grid gap-4 p-5 sm:grid-cols-[1fr_auto] ${item.inStock ? "" : "opacity-70"}`}>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/pharmacy/${p.id}`} className="text-lg font-semibold hover:text-primary">{p.name}</Link>
                {p.hours.is24 ? <Pill tone="teal">Open 24h</Pill> : isOpen ? <Pill tone="teal">Open now</Pill> : <Pill tone="muted">Closed</Pill>}
                {item.inStock ? <Pill tone="blue">In stock</Pill> : <Pill tone="red">Out of stock</Pill>}
              </div>
              <p className="text-sm text-muted-foreground">{med.brand} · {med.generic} {med.strength} {med.form}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-accent" />{km.toFixed(1)} km · {p.area}</span>
                <span className="inline-flex items-center gap-1"><Stars value={rating.avg} /> {rating.count ? `${rating.avg.toFixed(1)} (${rating.count})` : "No reviews"}</span>
                <span>Updated {timeAgo(item.updatedAt)}</span>
                {isStale(item.updatedAt) && <span className="inline-flex items-center gap-1 text-warning"><AlertTriangle className="h-4 w-4" /> May be outdated</span>}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
              <p className="font-display text-2xl font-bold text-primary">{naira(item.price)}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => { store.reportListing(item.id, p.id, "Incorrect stock or price"); toast.success("Thanks — the pharmacy and our team have been notified."); }}><Flag /> Report</Button>
                <Button size="sm" asChild><Link href={`/pharmacy/${p.id}`}>View</Link></Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

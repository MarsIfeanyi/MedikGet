"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Clock, Heart, MapPin, Navigation, Phone, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useStore, ratingOf } from "@/lib/store";
import { canReview, isOpenNow, isStale, naira, timeAgo } from "@/lib/search";
import { Pill, Stars } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function PharmacyPage({ id }: { id: string }) {
  const s = useStore();
  const p = s.pharmacies.find((x) => x.id === id);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [filter, setFilter] = useState("");

  if (!p || p.status !== "approved") return <div className="container-page py-20 text-center"><h1 className="text-2xl font-bold">Pharmacy not available</h1><Link href="/search" className="mt-4 inline-block text-primary">Back to search</Link></div>;

  const r = ratingOf(s.reviews, p.id);
  const reviews = s.reviews.filter((x) => x.pharmacyId === p.id && !x.hidden);
  const items = s.inventory.filter((i) => i.pharmacyId === p.id).map((i) => ({ i, m: s.medicines.find((m) => m.id === i.medicineId)! }))
    .filter(({ m }) => m && (m.brand + m.generic).toLowerCase().includes(filter.toLowerCase()));
  const fav = s.user ? (s.favourites[s.user.id] ?? []).includes(p.id) : false;
  const mine = s.user ? reviews.filter((x) => x.userId === s.user!.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] : undefined;
  const allowed = canReview(mine?.createdAt);
  const maps = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;

  return (
    <div className="container-page py-10">
      <div className="surface grid gap-6 p-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold">{p.name}</h1>
            <Pill tone="teal"><ShieldCheck className="h-3.5 w-3.5" /> Verified</Pill>
            {p.hours.is24 ? <Pill tone="teal">Open 24h</Pill> : isOpenNow(p.hours) ? <Pill tone="teal">Open now</Pill> : <Pill tone="muted">Closed</Pill>}
          </div>
          <div className="flex items-center gap-2 text-sm"><Stars value={r.avg} size={16} /> <span className="text-muted-foreground">{r.count ? `${r.avg.toFixed(1)} · ${r.count} reviews` : "No reviews yet"}</span></div>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" />{p.address}</li>
            <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" />{p.hours.is24 ? "Open 24 hours" : `Daily ${p.hours.open} – ${p.hours.close}`}</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /><a href={`tel:${p.phone.replace(/\s/g, "")}`} className="hover:text-primary">{p.phone}</a></li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent" />Licence {p.licence}</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2">
          <Button asChild variant="hero" size="lg"><a href={maps} target="_blank" rel="noreferrer" onClick={() => s.trackView(p.id, "directionTaps")}><Navigation /> Get directions</a></Button>
          <Button variant="outline" onClick={() => { if (!s.user) return toast.info("Sign in to save favourites."); s.toggleFavourite(p.id); }}>
            <Heart className={fav ? "fill-destructive text-destructive" : ""} /> {fav ? "Saved" : "Save"}
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">Medicines & prices</h2>
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" className="h-9 rounded-md border border-input bg-card px-3 text-sm" aria-label="Filter medicines" /></div>
          <div className="surface mt-4 divide-y divide-border">
            {items.map(({ i, m }) => (
              <div key={i.id} className="flex items-center justify-between gap-3 p-4">
                <div><p className="font-medium">{m.brand} <span className="text-muted-foreground">· {m.generic} {m.strength} {m.form}</span></p>
                  <p className="text-xs text-muted-foreground">Updated {timeAgo(i.updatedAt)} {isStale(i.updatedAt) && <span className="ml-1 inline-flex items-center gap-1 text-warning"><AlertTriangle className="h-3 w-3" />may be outdated</span>}</p></div>
                <div className="text-right"><p className="font-semibold text-primary">{naira(i.price)}</p>{i.inStock ? <Pill tone="blue">In stock</Pill> : <Pill tone="red">Out</Pill>}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Reviews</h2>
          <div className="surface mt-4 space-y-3 p-4">
            {!s.user ? <p className="text-sm text-muted-foreground"><Link href="/login" className="font-semibold text-primary">Sign in</Link> to leave a review.</p>
              : s.user.role !== "customer" ? <p className="text-sm text-muted-foreground">Only customer accounts can review.</p>
              : !allowed ? <p className="text-sm text-muted-foreground">You reviewed this pharmacy recently. You can review again 30 days after your last review.</p>
              : (
                <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!rating) return toast.error("Pick a star rating."); s.addReview(p.id, rating, comment); setRating(0); setComment(""); toast.success("Review posted"); }}>
                  <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="text-2xl"><span className={n <= rating ? "text-star" : "text-border"}>★</span></button>)}
                  </div>
                  <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was your visit? (optional)" maxLength={500} />
                  <Button type="submit" size="sm">Post review</Button>
                </form>
              )}
          </div>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
            {reviews.map((rv) => (
              <div key={rv.id} className="surface p-4">
                <div className="flex items-center justify-between"><span className="font-semibold">{rv.userName}</span><span className="text-xs text-muted-foreground">{timeAgo(rv.createdAt)}</span></div>
                <Stars value={rv.rating} />
                {rv.comment && <p className="mt-2 text-sm">{rv.comment}</p>}
                {rv.reply && <div className="mt-3 rounded-lg bg-secondary p-3 text-sm"><span className="font-semibold text-primary">Pharmacy reply: </span>{rv.reply}</div>}
                {s.user && !rv.reported && <button className="mt-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => { s.flagReview(rv.id); toast.success("Review reported for moderation"); }}>Report review</button>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { PageTitle, Stars } from "@/components/bits";
import { timeAgo } from "@/lib/search";

export function Account() {
  const s = useStore();
  if (!s.user) return <div className="container-page py-20 text-center"><Link href="/login" className="text-primary">Sign in to view your account</Link></div>;
  const favs = (s.favourites[s.user.id] ?? []).map((id) => s.pharmacies.find((p) => p.id === id)).filter(Boolean);
  const mine = s.reviews.filter((r) => r.userId === s.user!.id);
  return (
    <div className="container-page">
      <PageTitle title={`Hi, ${s.user.name.split(" ")[0]}`} sub={s.user.email} />
      <div className="grid gap-8 md:grid-cols-2">
        <section><h2 className="text-xl font-semibold">Saved pharmacies</h2>
          <div className="mt-4 space-y-3">
            {favs.length === 0 && <p className="text-sm text-muted-foreground">Nothing saved yet. Tap “Save” on a pharmacy page.</p>}
            {favs.map((p) => <Link key={p!.id} href={`/pharmacy/${p!.id}`} className="surface block p-4 hover:border-primary"><p className="font-semibold">{p!.name}</p><p className="text-sm text-muted-foreground">{p!.address}</p></Link>)}
          </div>
        </section>
        <section><h2 className="text-xl font-semibold">My reviews</h2>
          <div className="mt-4 space-y-3">
            {mine.length === 0 && <p className="text-sm text-muted-foreground">You haven't reviewed any pharmacy yet.</p>}
            {mine.map((r) => <div key={r.id} className="surface p-4"><p className="font-semibold">{s.pharmacies.find((p) => p.id === r.pharmacyId)?.name}</p><Stars value={r.rating} /><p className="mt-1 text-sm">{r.comment}</p><p className="text-xs text-muted-foreground">{timeAgo(r.createdAt)}</p></div>)}
          </div>
        </section>
      </div>
    </div>
  );
}

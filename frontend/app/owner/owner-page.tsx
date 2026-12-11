"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Download, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useStore, ratingOf } from "@/lib/store";
import { isStale, parseInventoryCsv, timeAgo } from "@/lib/search";
import { PageTitle, Pill, Stars, Stat } from "@/components/bits";
import { PharmacyForm } from "@/components/PharmacyForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const statusTone = { approved: "teal", pending: "warn", rejected: "red", suspended: "red" } as const;

export function Owner() {
  const s = useStore();
  const mine = s.user ? s.pharmacies.filter((p) => p.ownerId === s.user!.id) : [];
  const [sel, setSel] = useState<string | null>(null);
  if (!s.user || s.user.role !== "owner") return <div className="container-page py-20 text-center"><Link href="/login" className="text-primary">Sign in with a pharmacy owner account</Link></div>;
  const p = mine.find((x) => x.id === sel) ?? mine[0];

  return (
    <div className="container-page">
      <PageTitle title="Pharmacy dashboard" sub={`${mine.length} outlet${mine.length === 1 ? "" : "s"}`}>
        <Button asChild variant="teal"><Link href="/for-pharmacies"><Plus /> Add outlet</Link></Button>
      </PageTitle>
      {mine.length === 0 ? <div className="surface p-10 text-center text-muted-foreground">No outlets yet. <Link href="/for-pharmacies" className="text-primary">Register your first pharmacy</Link>.</div> : (
        <>
          <div className="flex flex-wrap gap-2">
            {mine.map((o) => (
              <button key={o.id} onClick={() => setSel(o.id)} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${o.id === p.id ? "border-primary bg-secondary text-primary" : "border-border bg-card"}`}>
                {o.name} <Pill tone={statusTone[o.status]}>{o.status}</Pill>
              </button>
            ))}
          </div>
          {p.status === "rejected" && <p className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">Rejected: {p.rejectReason}</p>}
          {p.status === "pending" && <p className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">Pending verification — you can prepare inventory now; it appears in search once approved.</p>}
          <OutletPanel key={p.id} pid={p.id} />
        </>
      )}
    </div>
  );
}

function OutletPanel({ pid }: { pid: string }) {
  const s = useStore();
  const p = s.pharmacies.find((x) => x.id === pid)!;
  const items = s.inventory.filter((i) => i.pharmacyId === pid);
  const stale = items.filter((i) => Date.now() - new Date(i.updatedAt).getTime() > 48 * 3600_000);
  const reviews = s.reviews.filter((r) => r.pharmacyId === pid && !r.hidden);
  const r = ratingOf(s.reviews, pid);
  const reports = s.reports.filter((x) => x.pharmacyId === pid && !x.resolved);
  const searchesMatched = s.searches.filter((q) => items.some((i) => { const m = s.medicines.find((x) => x.id === i.medicineId); return m && (m.brand + " " + m.generic).toLowerCase().includes(q.q.split(" ")[0]); })).length;

  const [newMed, setNewMed] = useState(""); const [newPrice, setNewPrice] = useState("");
  const [csvMsg, setCsvMsg] = useState<string[]>([]);

  const importCsv = async (file: File) => {
    const { rows, errors } = parseInventoryCsv(await file.text());
    const errs = [...errors]; let ok = 0;
    rows.forEach((row, i) => {
      const m = s.medicines.find((x) => x.brand.toLowerCase() === row.name.toLowerCase() || x.generic.toLowerCase() === row.name.toLowerCase());
      if (!m) errs.push(`Row ${i + 2}: "${row.name}" not in catalogue`); else { s.upsertItem(pid, m.id, row.price, row.inStock); ok++; }
    });
    setCsvMsg(errs); toast.success(`${ok} items imported${errs.length ? `, ${errs.length} errors` : ""}`);
  };
  const template = "data:text/csv;charset=utf-8," + encodeURIComponent("name,price,in_stock\nPanadol,600,yes\nAmoxil,2500,no\n");

  return (
    <Tabs defaultValue="inventory" className="mt-6">
      <TabsList><TabsTrigger value="inventory">Inventory</TabsTrigger><TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger><TabsTrigger value="insights">Insights</TabsTrigger><TabsTrigger value="profile">Profile</TabsTrigger></TabsList>

      <TabsContent value="inventory" className="space-y-4">
        {stale.length > 0 && <div className="flex items-center gap-2 rounded-lg bg-warning-soft p-3 text-sm text-warning"><AlertTriangle className="h-4 w-4" /> {stale.length} items haven't been updated in 48 hours. Refresh them to keep customer trust.</div>}
        {reports.length > 0 && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{reports.length} customer report(s) of incorrect stock or price on your listings.</div>}
        <div className="surface flex flex-wrap items-end gap-3 p-4">
          <div className="min-w-48 flex-1 space-y-1"><label className="text-xs font-semibold text-muted-foreground" htmlFor="nm">Add medicine</label>
            <select id="nm" value={newMed} onChange={(e) => setNewMed(e.target.value)} className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm">
              <option value="">Select from catalogue…</option>{s.medicines.map((m) => <option key={m.id} value={m.id}>{m.brand} · {m.generic} {m.strength} {m.form}</option>)}
            </select></div>
          <div className="w-32 space-y-1"><label className="text-xs font-semibold text-muted-foreground" htmlFor="np">Price (₦)</label><Input id="np" type="number" min={1} value={newPrice} onChange={(e) => setNewPrice(e.target.value)} /></div>
          <Button onClick={() => { if (!newMed || !(Number(newPrice) > 0)) return toast.error("Pick a medicine and price"); s.upsertItem(pid, newMed, Number(newPrice), true); setNewMed(""); setNewPrice(""); toast.success("Saved"); }}><Plus /> Add</Button>
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 text-sm font-medium hover:bg-secondary"><Upload className="h-4 w-4" /> Upload CSV
            <input type="file" accept=".csv" className="sr-only" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} /></label>
          <a href={template} download="medikget-inventory-template.csv" className="inline-flex h-9 items-center gap-2 px-2 text-sm text-primary"><Download className="h-4 w-4" />Template</a>
        </div>
        {csvMsg.length > 0 && <ul className="rounded-lg bg-muted p-3 text-xs text-destructive">{csvMsg.map((m) => <li key={m}>{m}</li>)}</ul>}
        <div className="surface divide-y divide-border">
          {items.map((i) => { const m = s.medicines.find((x) => x.id === i.medicineId); if (!m) return null; return (
            <div key={i.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="min-w-48 flex-1"><p className="font-medium">{m.brand} <span className="text-muted-foreground">{m.strength} {m.form}</span></p>
                <p className="text-xs text-muted-foreground">Updated {timeAgo(i.updatedAt)} {isStale(i.updatedAt) && <span className="text-warning">· may be outdated</span>}</p></div>
              <Input type="number" defaultValue={i.price} className="w-28" aria-label="Price" onBlur={(e) => Number(e.target.value) !== i.price && Number(e.target.value) > 0 && s.upsertItem(pid, m.id, Number(e.target.value), i.inStock)} />
              <label className="flex items-center gap-2 text-sm"><Switch checked={i.inStock} onCheckedChange={(c) => s.upsertItem(pid, m.id, i.price, c)} />{i.inStock ? "In stock" : "Out"}</label>
              <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => s.removeItem(i.id)}><Trash2 /></Button>
            </div>); })}
          {items.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No items yet.</p>}
        </div>
      </TabsContent>

      <TabsContent value="reviews" className="space-y-3">
        <p className="flex items-center gap-2 text-sm"><Stars value={r.avg} /> {r.avg.toFixed(1)} average from {r.count} reviews</p>
        {reviews.map((rv) => <ReviewReply key={rv.id} id={rv.id} />)}
      </TabsContent>

      <TabsContent value="insights" className="grid gap-4 sm:grid-cols-3">
        <Stat label="Listing views" value={p.views} />
        <Stat label="Searches matched" value={searchesMatched} />
        <Stat label="Direction taps" value={p.directionTaps} />
      </TabsContent>

      <TabsContent value="profile">
        <div className="surface p-6">
          <p className="mb-4 text-sm text-muted-foreground">Hours and phone apply immediately. Changing the address or licence sends the outlet back to admin review.</p>
          <PharmacyForm initial={p} submitLabel="Save changes" onSubmit={(v) => {
            const patch: Record<string, unknown> = { name: v.name, phone: v.phone, hours: v.hours, area: v.area, lat: v.lat, lng: v.lng };
            if (v.address !== p.address) patch.address = v.address;
            if (v.licence !== p.licence) patch.licence = v.licence;
            s.updatePharmacy(p.id, patch); toast.success("address" in patch || "licence" in patch ? "Saved — sent for re-verification" : "Saved");
          }} />
        </div>
      </TabsContent>
    </Tabs>
  );
}

function ReviewReply({ id }: { id: string }) {
  const s = useStore();
  const rv = s.reviews.find((x) => x.id === id)!;
  const [text, setText] = useState("");
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between"><span className="font-semibold">{rv.userName}</span><Stars value={rv.rating} /></div>
      <p className="mt-1 text-sm">{rv.comment}</p>
      {rv.reply ? <p className="mt-2 rounded-lg bg-secondary p-2 text-sm"><span className="font-semibold text-primary">Your reply: </span>{rv.reply}</p> : (
        <div className="mt-3 flex gap-2"><Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a public reply (one per review)" className="min-h-10" />
          <Button size="sm" onClick={() => text.trim() && s.replyReview(id, text.trim())}>Reply</Button></div>
      )}
    </div>
  );
}

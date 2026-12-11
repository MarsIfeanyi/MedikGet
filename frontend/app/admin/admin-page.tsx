"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { timeAgo } from "@/lib/search";
import { PageTitle, Pill, Stars, Stat } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Admin() {
  const s = useStore();
  if (!s.user || s.user.role !== "admin") return <div className="container-page py-20 text-center"><Link href="/login" className="text-primary">Sign in with an admin account</Link></div>;
  const pending = s.pharmacies.filter((p) => p.status === "pending");
  const flagged = s.reviews.filter((r) => r.reported);
  const openReports = s.reports.filter((r) => !r.resolved);
  const day = s.searches.filter((q) => Date.now() - new Date(q.at).getTime() < 86400_000);

  return (
    <div className="container-page">
      <PageTitle title="Operations" sub="Keep MedikGet trustworthy and healthy">
        <Button variant="outline" size="sm" onClick={() => { s.resetDemo(); toast.success("Demo data reset"); }}>Reset demo data</Button>
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Approved pharmacies" value={s.pharmacies.filter((p) => p.status === "approved").length} />
        <Stat label="Pending verification" value={pending.length} />
        <Stat label="Searches (24h)" value={day.length} />
        <Stat label="No-result searches (24h)" value={day.filter((q) => q.results === 0).length} />
      </div>
      <Tabs defaultValue="verify" className="mt-8">
        <TabsList className="flex-wrap">
          <TabsTrigger value="verify">Verification ({pending.length})</TabsTrigger>
          <TabsTrigger value="pharmacies">Pharmacies</TabsTrigger>
          <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
          <TabsTrigger value="moderation">Moderation ({flagged.length + openReports.length})</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="gaps">Supply gaps</TabsTrigger>
          <TabsTrigger value="audit">Audit log</TabsTrigger>
        </TabsList>

        <TabsContent value="verify" className="space-y-3">
          {pending.length === 0 && <p className="text-sm text-muted-foreground">Queue is clear.</p>}
          {pending.map((p) => <Verify key={p.id} id={p.id} />)}
        </TabsContent>

        <TabsContent value="pharmacies">
          <div className="surface divide-y divide-border">
            {s.pharmacies.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex-1"><p className="font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{p.area} · {p.licence} · owner {s.users.find((u) => u.id === p.ownerId)?.name}</p></div>
                <Pill tone={p.status === "approved" ? "teal" : p.status === "pending" ? "warn" : "red"}>{p.status}</Pill>
                {p.status === "approved" && <Button size="sm" variant="destructive" onClick={() => s.setPharmacyStatus(p.id, "suspended", "Admin action")}>Suspend</Button>}
                {p.status === "suspended" && <Button size="sm" variant="outline" onClick={() => s.setPharmacyStatus(p.id, "approved")}>Reinstate</Button>}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="catalogue"><Catalogue /></TabsContent>

        <TabsContent value="moderation" className="space-y-6">
          <section><h3 className="font-semibold">Reported reviews</h3>
            <div className="mt-3 space-y-3">{flagged.length === 0 && <p className="text-sm text-muted-foreground">None.</p>}
              {flagged.map((r) => (
                <div key={r.id} className="surface flex flex-wrap items-center gap-3 p-4">
                  <div className="flex-1"><p className="text-sm font-semibold">{r.userName} on {s.pharmacies.find((p) => p.id === r.pharmacyId)?.name}</p><Stars value={r.rating} /><p className="text-sm">{r.comment}</p></div>
                  <Button size="sm" variant="outline" onClick={() => s.moderateReview(r.id, "keep")}>Keep</Button>
                  <Button size="sm" variant="secondary" onClick={() => s.moderateReview(r.id, "hide")}>Hide</Button>
                  <Button size="sm" variant="destructive" onClick={() => s.moderateReview(r.id, "delete")}>Delete</Button>
                </div>))}
            </div></section>
          <section><h3 className="font-semibold">Listing reports</h3>
            <div className="mt-3 space-y-2">{openReports.length === 0 && <p className="text-sm text-muted-foreground">None.</p>}
              {openReports.map((r) => { const it = s.inventory.find((i) => i.id === r.itemId); const m = s.medicines.find((x) => x.id === it?.medicineId); return (
                <div key={r.id} className="surface flex items-center gap-3 p-3 text-sm"><span className="flex-1">{m?.brand} at {s.pharmacies.find((p) => p.id === r.pharmacyId)?.name} — {r.reason} · {timeAgo(r.createdAt)}</span><Button size="sm" variant="outline" onClick={() => s.resolveReport(r.id)}>Resolve</Button></div>); })}
            </div></section>
        </TabsContent>

        <TabsContent value="users">
          <div className="surface divide-y divide-border">
            {s.users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex-1"><p className="font-medium">{u.name} {u.suspended && <Pill tone="red">suspended</Pill>}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                <select value={u.role} disabled={u.id === s.user!.id} onChange={(e) => s.setUser(u.id, { role: e.target.value as typeof u.role })} className="h-8 rounded-md border border-input bg-card px-2 text-sm" aria-label="Role">
                  <option value="customer">Customer</option><option value="owner">Owner</option><option value="admin">Admin</option>
                </select>
                {u.id !== s.user!.id && <Button size="sm" variant="outline" onClick={() => s.setUser(u.id, { suspended: !u.suspended })}>{u.suspended ? "Restore" : "Suspend"}</Button>}
              </div>))}
          </div>
        </TabsContent>

        <TabsContent value="gaps"><Gaps /></TabsContent>

        <TabsContent value="audit">
          <div className="surface divide-y divide-border text-sm">
            {s.audit.length === 0 && <p className="p-4 text-muted-foreground">No admin actions yet.</p>}
            {s.audit.map((a) => <div key={a.id} className="flex gap-3 p-3"><span className="w-20 shrink-0 text-muted-foreground">{timeAgo(a.at)}</span><span className="font-medium">{a.actor}</span><span className="text-muted-foreground">{a.action}</span></div>)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Verify({ id }: { id: string }) {
  const s = useStore();
  const p = s.pharmacies.find((x) => x.id === id)!;
  const [reason, setReason] = useState("");
  return (
    <div className="surface grid gap-3 p-4 md:grid-cols-[1fr_auto]">
      <div className="text-sm"><p className="text-base font-semibold">{p.name}</p><p className="text-muted-foreground">{p.address} · {p.phone}</p><p>Licence <span className="font-mono">{p.licence}</span> · document attached · submitted {timeAgo(p.createdAt)}</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <Input placeholder="Reason (required to reject)" value={reason} onChange={(e) => setReason(e.target.value)} className="w-56" />
        <Button variant="destructive" size="sm" onClick={() => { if (!reason.trim()) return toast.error("Give a reason"); s.setPharmacyStatus(id, "rejected", reason.trim()); toast("Rejected — owner notified"); }}>Reject</Button>
        <Button variant="teal" size="sm" onClick={() => { s.setPharmacyStatus(id, "approved"); toast.success("Approved — now visible in search"); }}>Approve</Button>
      </div>
    </div>
  );
}

function Catalogue() {
  const s = useStore();
  const [m, setM] = useState({ brand: "", generic: "", strength: "", form: "Tablet" });
  return (
    <div className="space-y-4">
      <form className="surface flex flex-wrap items-end gap-2 p-4" onSubmit={(e) => { e.preventDefault(); const err = s.addMedicine(m); if (err) return toast.error(err); toast.success("Added"); setM({ brand: "", generic: "", strength: "", form: "Tablet" }); }}>
        <Input required placeholder="Brand name" value={m.brand} onChange={(e) => setM({ ...m, brand: e.target.value })} className="w-40" />
        <Input required placeholder="Generic name" value={m.generic} onChange={(e) => setM({ ...m, generic: e.target.value })} className="w-44" />
        <Input required placeholder="Strength" value={m.strength} onChange={(e) => setM({ ...m, strength: e.target.value })} className="w-28" />
        <select value={m.form} onChange={(e) => setM({ ...m, form: e.target.value })} className="h-9 rounded-md border border-input bg-card px-2 text-sm" aria-label="Form">
          {["Tablet", "Capsule", "Syrup", "Injection", "Inhaler", "Cream"].map((f) => <option key={f}>{f}</option>)}</select>
        <Button type="submit">Add medicine</Button>
      </form>
      <div className="surface divide-y divide-border">
        {s.medicines.map((x) => <div key={x.id} className="flex items-center gap-3 p-3 text-sm"><span className="flex-1"><b>{x.brand}</b> · {x.generic} {x.strength} {x.form}</span><Button size="sm" variant="ghost" onClick={() => s.removeMedicine(x.id)}>Remove</Button></div>)}
      </div>
    </div>
  );
}

function Gaps() {
  const s = useStore();
  const rows = useMemo(() => {
    const map = new Map<string, number>();
    s.searches.filter((q) => q.results === 0).forEach((q) => map.set(`${q.q}|${q.area}`, (map.get(`${q.q}|${q.area}`) ?? 0) + 1));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [s.searches]);
  return (
    <div className="surface divide-y divide-border text-sm">
      <div className="grid grid-cols-[1fr_8rem_5rem] p-3 font-semibold text-muted-foreground"><span>Query</span><span>Area</span><span>Count</span></div>
      {rows.map(([k, n]) => { const [q, a] = k.split("|"); return <div key={k} className="grid grid-cols-[1fr_8rem_5rem] p-3"><span className="font-medium">{q}</span><span>{a}</span><span>{n}</span></div>; })}
    </div>
  );
}

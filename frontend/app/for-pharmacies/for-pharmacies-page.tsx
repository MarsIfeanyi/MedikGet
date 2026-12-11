"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, FileSpreadsheet, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PharmacyForm } from "@/components/PharmacyForm";
import { Button } from "@/components/ui/button";

export function ForPharmacies() {
  const s = useStore();
  const router = useRouter();
  return (
    <div className="container-page py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold">Be the pharmacy people find first.</h1>
          <p className="text-lg text-muted-foreground">Customers search MedikGet when they need a medicine now. Keep your stock current and they'll walk straight to your counter.</p>
          {[
            { i: ShieldCheck, t: "Verified listing", d: "We check your PCN licence so customers trust you." },
            { i: FileSpreadsheet, t: "Spreadsheet upload", d: "Bulk import stock and prices from a CSV." },
            { i: Users, t: "Multiple outlets", d: "Run all your branches from one account." },
            { i: BarChart3, t: "Demand insights", d: "See views, searches and direction taps." },
          ].map(({ i: I, t, d }) => (
            <div key={t} className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-soft text-accent"><I className="h-5 w-5" /></span><div><p className="font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div></div>
          ))}
        </div>
        <div className="surface p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Register a pharmacy</h2>
          {!s.user ? (
            <div className="mt-4 space-y-3"><p className="text-sm text-muted-foreground">Create a pharmacy owner account first.</p><Button asChild variant="hero"><Link href="/login">Sign in / Sign up</Link></Button></div>
          ) : s.user.role !== "owner" ? (
            <p className="mt-4 text-sm text-muted-foreground">You're signed in as a {s.user.role}. Use a pharmacy owner account to register.</p>
          ) : (
            <div className="mt-5"><PharmacyForm submitLabel="Submit for verification" onSubmit={(v) => { s.registerPharmacy(v); toast.success("Submitted — status: Pending verification"); router.push("/owner"); }} /></div>
          )}
        </div>
      </div>
    </div>
  );
}

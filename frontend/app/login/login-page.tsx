"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const demos = [
  { role: "Customer", email: "customer@medikget.ng" },
  { role: "Pharmacy owner", email: "owner@medikget.ng" },
  { role: "Admin", email: "admin@medikget.ng" },
];

export function Login() {
  const s = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"customer" | "owner">("customer");

  const go = (r: string) => router.push(r === "owner" ? "/owner" : r === "admin" ? "/admin" : "/account");
  const signIn = (e: string) => {
    const err = s.login(e);
    if (err) return toast.error(err);
    const u = s.users.find((x) => x.email.toLowerCase() === e.toLowerCase())!;
    toast.success(`Welcome back, ${u.name.split(" ")[0]}`); go(u.role);
  };

  return (
    <div className="container-page grid max-w-md py-16">
      <div className="surface p-8">
        <h1 className="text-2xl font-bold">{mode === "in" ? "Sign in" : "Create account"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Searching never needs an account. Sign in to review, save favourites or manage a pharmacy.</p>
        <form className="mt-6 space-y-4" onSubmit={(e) => {
          e.preventDefault();
          if (mode === "in") return signIn(email);
          if (!name.trim()) return toast.error("Enter your name");
          const err = s.signup(name.trim(), email.trim(), role);
          if (err) return toast.error(err);
          toast.success("Account created"); go(role);
        }}>
          {mode === "up" && <div className="space-y-1.5"><Label htmlFor="name">Full name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>}
          <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          {mode === "up" && (
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
              {(["customer", "owner"] as const).map((r) => (
                <button type="button" key={r} onClick={() => setRole(r)} aria-pressed={role === r}
                  className={`rounded-lg border p-3 text-sm font-semibold ${role === r ? "border-primary bg-secondary text-primary" : "border-border text-muted-foreground"}`}>
                  {r === "customer" ? "I need medicine" : "I run a pharmacy"}
                </button>
              ))}
            </div>
          )}
          <Button type="submit" variant="hero" className="w-full">{mode === "in" ? "Sign in" : "Create account"}</Button>
        </form>
        <button className="mt-4 text-sm text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}</button>
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Demo accounts</p>
          <div className="mt-2 grid gap-2">
            {demos.map((d) => <Button key={d.email} variant="outline" size="sm" className="justify-between" onClick={() => signIn(d.email)}>{d.role}<span className="text-muted-foreground">{d.email}</span></Button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

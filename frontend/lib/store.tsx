"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  seedInventory, seedMedicines, seedPharmacies, seedReviews, seedSearches, seedUsers,
  type AuditEntry, type InventoryItem, type Medicine, type Pharmacy, type Report, type Review, type SearchLog, type User,
} from "./data";

interface State {
  users: User[]; medicines: Medicine[]; pharmacies: Pharmacy[]; inventory: InventoryItem[];
  reviews: Review[]; reports: Report[]; audit: AuditEntry[]; searches: SearchLog[];
  favourites: Record<string, string[]>; currentUserId: string | null;
}
const initial: State = {
  users: seedUsers, medicines: seedMedicines, pharmacies: seedPharmacies, inventory: seedInventory,
  reviews: seedReviews, reports: [], audit: [], searches: seedSearches, favourites: {}, currentUserId: null,
};
const KEY = "medikget-v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

function useStoreImpl() {
  const [s, setS] = useState<State>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setS({ ...initial, ...JSON.parse(raw) }); } catch { /* ignore */ }
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);

  const user = s.users.find((u) => u.id === s.currentUserId) ?? null;
  const log = (st: State, action: string): AuditEntry[] => [{ id: uid(), at: now(), actor: user?.name ?? "system", action }, ...st.audit];

  return {
    ...s, user,
    login(email: string) {
      const u = s.users.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (!u) return "No account with that email.";
      if (u.suspended) return "This account is suspended.";
      setS((st) => ({ ...st, currentUserId: u.id })); return null;
    },
    signup(name: string, email: string, role: "customer" | "owner") {
      if (s.users.some((x) => x.email.toLowerCase() === email.toLowerCase())) return "Email already registered.";
      const u: User = { id: uid(), name, email, role };
      setS((st) => ({ ...st, users: [...st.users, u], currentUserId: u.id })); return null;
    },
    logout() { setS((st) => ({ ...st, currentUserId: null })); },
    logSearch(q: string, area: string, results: number) {
      setS((st) => ({ ...st, searches: [{ q: q.toLowerCase(), area, results, at: now() }, ...st.searches].slice(0, 500) }));
    },
    trackView(id: string, kind: "views" | "directionTaps") {
      setS((st) => ({ ...st, pharmacies: st.pharmacies.map((p) => (p.id === id ? { ...p, [kind]: p[kind] + 1 } : p)) }));
    },
    toggleFavourite(pid: string) {
      if (!user) return;
      setS((st) => { const f = st.favourites[user.id] ?? []; return { ...st, favourites: { ...st.favourites, [user.id]: f.includes(pid) ? f.filter((x) => x !== pid) : [...f, pid] } }; });
    },
    addReview(pharmacyId: string, rating: number, comment: string) {
      if (!user) return;
      const r: Review = { id: uid(), pharmacyId, userId: user.id, userName: user.name.split(" ")[0] + " " + (user.name.split(" ")[1]?.[0] ?? "") + ".", rating, comment, createdAt: now() };
      setS((st) => ({ ...st, reviews: [r, ...st.reviews] }));
    },
    replyReview(id: string, reply: string) { setS((st) => ({ ...st, reviews: st.reviews.map((r) => (r.id === id ? { ...r, reply } : r)) })); },
    flagReview(id: string) { setS((st) => ({ ...st, reviews: st.reviews.map((r) => (r.id === id ? { ...r, reported: true } : r)) })); },
    moderateReview(id: string, action: "hide" | "delete" | "keep") {
      setS((st) => ({
        ...st, audit: log(st, `Review ${id}: ${action}`),
        reviews: action === "delete" ? st.reviews.filter((r) => r.id !== id) : st.reviews.map((r) => (r.id === id ? { ...r, hidden: action === "hide", reported: false } : r)),
      }));
    },
    reportListing(itemId: string, pharmacyId: string, reason: string) {
      setS((st) => ({ ...st, reports: [{ id: uid(), itemId, pharmacyId, reason, createdAt: now() }, ...st.reports] }));
    },
    resolveReport(id: string) { setS((st) => ({ ...st, audit: log(st, `Resolved listing report ${id}`), reports: st.reports.map((r) => (r.id === id ? { ...r, resolved: true } : r)) })); },
    registerPharmacy(p: Omit<Pharmacy, "id" | "ownerId" | "status" | "views" | "directionTaps" | "createdAt">) {
      if (!user) return;
      const np: Pharmacy = { ...p, id: uid(), ownerId: user.id, status: "pending", views: 0, directionTaps: 0, createdAt: now() };
      setS((st) => ({ ...st, pharmacies: [...st.pharmacies, np] }));
    },
    updatePharmacy(id: string, patch: Partial<Pharmacy>) {
      const needsReview = "address" in patch || "licence" in patch;
      setS((st) => ({ ...st, pharmacies: st.pharmacies.map((p) => (p.id === id ? { ...p, ...patch, status: needsReview && p.status === "approved" ? "pending" : p.status } : p)) }));
    },
    setPharmacyStatus(id: string, status: Pharmacy["status"], reason?: string) {
      setS((st) => ({ ...st, audit: log(st, `Pharmacy ${st.pharmacies.find((p) => p.id === id)?.name}: ${status}${reason ? ` (${reason})` : ""}`), pharmacies: st.pharmacies.map((p) => (p.id === id ? { ...p, status, rejectReason: reason } : p)) }));
    },
    upsertItem(pharmacyId: string, medicineId: string, price: number, inStock: boolean) {
      setS((st) => {
        const ex = st.inventory.find((i) => i.pharmacyId === pharmacyId && i.medicineId === medicineId);
        const inventory = ex
          ? st.inventory.map((i) => (i === ex ? { ...i, price, inStock, updatedAt: now() } : i))
          : [...st.inventory, { id: uid(), pharmacyId, medicineId, price, inStock, updatedAt: now() }];
        return { ...st, inventory };
      });
    },
    removeItem(id: string) { setS((st) => ({ ...st, inventory: st.inventory.filter((i) => i.id !== id) })); },
    addMedicine(m: Omit<Medicine, "id">) {
      const dup = s.medicines.some((x) => x.brand.toLowerCase() === m.brand.toLowerCase() && x.strength === m.strength && x.form === m.form);
      if (dup) return "Duplicate: this brand, strength and form already exist.";
      setS((st) => ({ ...st, audit: log(st, `Added medicine ${m.brand} ${m.strength}`), medicines: [...st.medicines, { ...m, id: uid() }] })); return null;
    },
    removeMedicine(id: string) { setS((st) => ({ ...st, audit: log(st, `Removed medicine ${id}`), medicines: st.medicines.filter((m) => m.id !== id), inventory: st.inventory.filter((i) => i.medicineId !== id) })); },
    setUser(id: string, patch: Partial<User>) { setS((st) => ({ ...st, audit: log(st, `User ${id}: ${JSON.stringify(patch)}`), users: st.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) })); },
    resetDemo() { localStorage.removeItem(KEY); setS(initial); },
  };
}

type Store = ReturnType<typeof useStoreImpl>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useStoreImpl();
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
export function ratingOf(reviews: Review[], pid: string) {
  const r = reviews.filter((x) => x.pharmacyId === pid && !x.hidden);
  return { avg: r.length ? r.reduce((a, b) => a + b.rating, 0) / r.length : 0, count: r.length };
}

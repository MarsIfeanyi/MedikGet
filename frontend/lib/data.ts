export type Role = "customer" | "owner" | "admin";
export interface User { id: string; name: string; email: string; role: Role; suspended?: boolean }
export interface Medicine { id: string; brand: string; generic: string; strength: string; form: string; aliases?: string[] }
export interface Hours { open: string; close: string; is24: boolean }
export type PharmacyStatus = "pending" | "approved" | "rejected" | "suspended";
export interface Pharmacy {
  id: string; ownerId: string; name: string; address: string; area: string;
  lat: number; lng: number; phone: string; hours: Hours; licence: string;
  status: PharmacyStatus; rejectReason?: string; views: number; directionTaps: number; createdAt: string;
}
export interface InventoryItem { id: string; pharmacyId: string; medicineId: string; price: number; inStock: boolean; updatedAt: string }
export interface Review { id: string; pharmacyId: string; userId: string; userName: string; rating: number; comment: string; createdAt: string; reply?: string; hidden?: boolean; reported?: boolean }
export interface Report { id: string; itemId: string; pharmacyId: string; reason: string; createdAt: string; resolved?: boolean }
export interface AuditEntry { id: string; at: string; actor: string; action: string }
export interface SearchLog { q: string; area: string; results: number; at: string }

export const AREAS: Record<string, { lat: number; lng: number }> = {
  "Ikeja": { lat: 6.6018, lng: 3.3515 },
  "Yaba": { lat: 6.5095, lng: 3.3711 },
  "Surulere": { lat: 6.4969, lng: 3.3481 },
  "Lekki": { lat: 6.4698, lng: 3.5852 },
  "Victoria Island": { lat: 6.4281, lng: 3.4219 },
  "Ikoyi": { lat: 6.4549, lng: 3.4366 },
  "Ajah": { lat: 6.4683, lng: 3.5662 },
  "Maryland": { lat: 6.5717, lng: 3.3667 },
};

const ago = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

export const seedUsers: User[] = [
  { id: "u1", name: "Ada Okafor", email: "customer@medikget.ng", role: "customer" },
  { id: "u2", name: "Tunde Bakare", email: "owner@medikget.ng", role: "owner" },
  { id: "u3", name: "MedikGet Ops", email: "admin@medikget.ng", role: "admin" },
  { id: "u4", name: "Chioma Eze", email: "chioma@example.com", role: "customer" },
  { id: "u5", name: "Ibrahim Musa", email: "ibrahim@example.com", role: "owner" },
];

export const seedMedicines: Medicine[] = [
  { id: "m1", brand: "Panadol", generic: "Paracetamol", strength: "500mg", form: "Tablet", aliases: ["acetaminophen"] },
  { id: "m2", brand: "Amoxil", generic: "Amoxicillin", strength: "500mg", form: "Capsule" },
  { id: "m3", brand: "Coartem", generic: "Artemether/Lumefantrine", strength: "20/120mg", form: "Tablet", aliases: ["malaria", "act"] },
  { id: "m4", brand: "Flagyl", generic: "Metronidazole", strength: "400mg", form: "Tablet" },
  { id: "m5", brand: "Ventolin", generic: "Salbutamol", strength: "100mcg", form: "Inhaler", aliases: ["albuterol"] },
  { id: "m6", brand: "Glucophage", generic: "Metformin", strength: "500mg", form: "Tablet" },
  { id: "m7", brand: "Norvasc", generic: "Amlodipine", strength: "5mg", form: "Tablet" },
  { id: "m8", brand: "Augmentin", generic: "Amoxicillin/Clavulanate", strength: "625mg", form: "Tablet" },
  { id: "m9", brand: "Buscopan", generic: "Hyoscine butylbromide", strength: "10mg", form: "Tablet" },
  { id: "m10", brand: "Ciprotab", generic: "Ciprofloxacin", strength: "500mg", form: "Tablet" },
  { id: "m11", brand: "Emzor Paracetamol", generic: "Paracetamol", strength: "500mg", form: "Tablet" },
  { id: "m12", brand: "Loratyn", generic: "Loratadine", strength: "10mg", form: "Tablet" },
];

const ph = (id: string, ownerId: string, name: string, area: string, dLat: number, dLng: number, hours: Hours, status: PharmacyStatus = "approved"): Pharmacy => ({
  id, ownerId, name, area, address: `${10 + id.length * 7} ${name.split(" ")[0]} Street, ${area}, Lagos`,
  lat: AREAS[area].lat + dLat, lng: AREAS[area].lng + dLng, phone: `+234 80${id.charCodeAt(1)}${id.length} 555 01${id.charCodeAt(1) % 10}`,
  hours, licence: `PCN/${area.slice(0, 3).toUpperCase()}/${1000 + id.charCodeAt(1)}`, status, views: 40 + id.charCodeAt(1) * 3, directionTaps: 8 + id.charCodeAt(1) % 20, createdAt: ago(900),
});
const day: Hours = { open: "08:00", close: "21:00", is24: false };
const late: Hours = { open: "07:00", close: "23:00", is24: false };
const allDay: Hours = { open: "00:00", close: "23:59", is24: true };

export const seedPharmacies: Pharmacy[] = [
  ph("p1", "u2", "HealthPlus Pharmacy", "Ikeja", 0.004, 0.002, allDay),
  ph("p2", "u2", "HealthPlus Allen", "Ikeja", -0.01, 0.008, day),
  ph("p3", "u5", "MedPlus Yaba", "Yaba", 0.002, -0.003, late),
  ph("p4", "u5", "Alpha Pharmacy", "Surulere", 0.003, 0.004, day),
  ph("p5", "u2", "Nett Pharmacy", "Lekki", -0.002, 0.006, allDay),
  ph("p6", "u5", "Bola Chemist", "Victoria Island", 0.001, 0.001, day),
  ph("p7", "u5", "Ikoyi Wellness Pharmacy", "Ikoyi", 0.002, -0.002, late),
  ph("p8", "u2", "Ajah Care Pharmacy", "Ajah", 0.0, 0.003, day),
  ph("p9", "u5", "Maryland Drugs", "Maryland", 0.001, 0.0, day, "pending"),
];

const base: Record<string, number> = { m1: 600, m2: 2500, m3: 3800, m4: 900, m5: 5200, m6: 2200, m7: 3000, m8: 7500, m9: 2100, m10: 2800, m11: 400, m12: 1500 };
export const seedInventory: InventoryItem[] = seedPharmacies.flatMap((p, pi) =>
  seedMedicines.filter((_, mi) => (mi + pi) % 4 !== 0).map((m, mi) => ({
    id: `i_${p.id}_${m.id}`, pharmacyId: p.id, medicineId: m.id,
    price: Math.round((base[m.id] * (0.85 + ((pi * 7 + mi * 3) % 10) / 25)) / 50) * 50,
    inStock: (pi + mi) % 6 !== 0,
    updatedAt: ago(((pi * 13 + mi * 5) % 9 === 0) ? 200 : ((pi + mi) % 30) + 1),
  })));

export const seedReviews: Review[] = [
  { id: "r1", pharmacyId: "p1", userId: "u4", userName: "Chioma E.", rating: 5, comment: "Open at 2am when my son had a fever. Pharmacist was very kind.", createdAt: ago(50) },
  { id: "r2", pharmacyId: "p1", userId: "u1", userName: "Ada O.", rating: 4, comment: "Had my inhaler in stock as listed. Slightly pricey.", createdAt: ago(300), reply: "Thanks Ada! We'll keep prices competitive." },
  { id: "r3", pharmacyId: "p3", userId: "u4", userName: "Chioma E.", rating: 4, comment: "Quick service, good prices.", createdAt: ago(120) },
  { id: "r4", pharmacyId: "p5", userId: "u1", userName: "Ada O.", rating: 5, comment: "Exactly the price shown in the app.", createdAt: ago(80) },
  { id: "r5", pharmacyId: "p4", userId: "u4", userName: "Chioma E.", rating: 2, comment: "Listing said in stock but they had run out.", createdAt: ago(30), reported: true },
  { id: "r6", pharmacyId: "p6", userId: "u1", userName: "Ada O.", rating: 3, comment: "Okay, but long queue.", createdAt: ago(400) },
];

export const seedSearches: SearchLog[] = [
  { q: "insulin glargine", area: "Yaba", results: 0, at: ago(5) },
  { q: "insulin glargine", area: "Ikeja", results: 0, at: ago(9) },
  { q: "misoprostol", area: "Lekki", results: 0, at: ago(20) },
  { q: "panadol", area: "Ikeja", results: 6, at: ago(2) },
  { q: "coartem", area: "Surulere", results: 5, at: ago(3) },
  { q: "zinc sulphate", area: "Ajah", results: 0, at: ago(30) },
];

import { Star } from "lucide-react";
import type { ReactNode } from "react";

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? "fill-star text-star" : "text-border"} />
      ))}
    </span>
  );
}

const tones = {
  teal: "bg-teal-soft text-accent",
  blue: "bg-secondary text-primary",
  warn: "bg-warning-soft text-warning",
  red: "bg-destructive/10 text-destructive",
  muted: "bg-muted text-muted-foreground",
} as const;
export function Pill({ tone = "blue", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-6 pt-10">
      <div><h1 className="text-3xl font-bold">{title}</h1>{sub && <p className="mt-1 text-muted-foreground">{sub}</p>}</div>
      {children}
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return <div className="surface p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 font-display text-2xl font-bold text-foreground">{value}</p></div>;
}

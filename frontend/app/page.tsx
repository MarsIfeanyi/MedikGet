import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Clock, MapPin, Search, Star, Wallet } from "lucide-react";
import pharmacist from "@/assets/pharmacist.jpg";
import { pageMetadata } from "@/lib/metadata";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";

export const metadata = pageMetadata({
  title: "MedikGet — Find your medicine nearby, in one trip",
  description:
    "Search a medicine and see which nearby verified pharmacies have it in stock, at what price, and open now.",
  ogTitle: "MedikGet — Find your medicine nearby",
  ogDescription: "Compare stock, price and distance across verified pharmacies in Lagos.",
});

const popular = ["Panadol", "Coartem", "Amoxicillin", "Ventolin", "Metformin", "Flagyl"];

export default function Index() {
  return (
    <>
      <section className="bg-gradient-hero">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-teal-soft px-3 py-1 text-xs font-semibold text-accent">
              <BadgeCheck className="h-4 w-4" /> Every pharmacy verified
            </span>
            <h1 className="text-4xl font-bold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
              Know where your medicine is{" "}
              <span className="bg-gradient-brand bg-clip-text text-transparent">
                before you leave home.
              </span>
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              See which nearby pharmacies have it in stock, compare prices and distance, then make
              one trip instead of five.
            </p>
            <SearchBar large />
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Popular:</span>
              {popular.map((p) => (
                <Link
                  key={p}
                  href={{ pathname: "/search", query: { q: p, area: "Ikeja" } }}
                  className="rounded-full border border-border bg-card px-3 py-1 font-medium text-secondary-foreground hover:border-primary hover:text-primary"
                >
                  {p}
                </Link>
              ))}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <Image
              src={pharmacist}
              alt="Pharmacist holding a medicine box at the counter"
              priority
              sizes="(min-width: 448px) 28rem, 100vw"
              className="aspect-8/9 w-full rounded-3xl object-cover shadow-brand"
            />
            <div className="surface absolute -bottom-6 -left-4 flex items-center gap-3 p-3 sm:-left-10">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-soft text-accent">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="text-sm">
                <p className="font-semibold">Coartem in stock</p>
                <p className="text-muted-foreground">0.6 km · ₦3,650 · Open 24h</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <h2 className="text-center text-3xl font-bold">
          From "I need this" to "I know where" in under 2 minutes
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-4">
          {[
            { icon: Search, t: "Search", d: "Brand or generic name. Typos are fine." },
            { icon: Wallet, t: "Compare", d: "Price, distance and how fresh the stock info is." },
            { icon: Clock, t: "Go", d: "Filter for open now, then tap for directions." },
            { icon: Star, t: "Rate", d: "Help the next person pick a reliable pharmacy." },
          ].map(({ icon: I, t, d }, i) => (
            <div key={t} className="surface p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-secondary text-primary">
                  <I className="h-5 w-5" />
                </span>
                <span className="font-display text-3xl font-bold text-border">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-brand p-10 text-primary-foreground md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold">Run a pharmacy?</h2>
            <p className="mt-2 max-w-lg opacity-90">
              Get found by customers who are already looking for what you stock. Listing is free
              during our Lagos pilot.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link href="/for-pharmacies">List your pharmacy</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

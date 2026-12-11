"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { AREAS } from "@/lib/data";
import { Button } from "@/components/ui/button";

export function SearchBar({ initialQ = "", initialArea = "Ikeja", large = false }: { initialQ?: string; initialArea?: string; large?: boolean }) {
  const [q, setQ] = useState(initialQ);
  const [area, setArea] = useState(initialArea);
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // Keep any existing filters (sort, open) and replace the query and area.
        const params = new URLSearchParams(window.location.search);
        params.set("q", q);
        params.set("area", area);
        router.push(`/search?${params.toString()}`);
      }}
      className={`surface flex flex-col gap-2 p-2 sm:flex-row sm:items-center ${large ? "sm:p-2.5" : ""}`}
      role="search"
    >
      <label className="flex flex-1 items-center gap-2 px-3">
        <Search className="h-5 w-5 shrink-0 text-primary" aria-hidden />
        <span className="sr-only">Medicine name</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search medicine, e.g. Panadol or amoxicillin"
          className={`w-full bg-transparent py-2 outline-none placeholder:text-muted-foreground ${large ? "text-base sm:text-lg" : "text-sm"}`} />
      </label>
      <label className="flex items-center gap-2 border-border px-3 sm:border-l">
        <MapPin className="h-5 w-5 shrink-0 text-accent" aria-hidden />
        <span className="sr-only">Area</span>
        <select value={area} onChange={(e) => setArea(e.target.value)} className="w-full bg-transparent py-2 text-sm font-medium outline-none sm:w-40">
          {Object.keys(AREAS).map((a) => <option key={a}>{a}</option>)}
          <option value="my-location">My location</option>
        </select>
      </label>
      <Button type="submit" variant="hero" size={large ? "lg" : "default"} className="rounded-lg">Find it</Button>
    </form>
  );
}

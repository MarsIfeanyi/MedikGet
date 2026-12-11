import { Suspense } from "react";

import { pageMetadata } from "@/lib/metadata";
import { SearchPage } from "./search-page";

export const metadata = pageMetadata({
  title: "Search medicines near you — MedikGet",
  description:
    "Compare stock, price, distance and ratings for a medicine across verified pharmacies.",
  ogDescription: "Find which nearby pharmacy has your medicine in stock.",
});

export default function Page() {
  // SearchPage reads the query string on the client, so it needs a Suspense boundary.
  return (
    <Suspense fallback={<div className="container-page py-8" />}>
      <SearchPage />
    </Suspense>
  );
}

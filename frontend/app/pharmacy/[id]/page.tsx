import { pageMetadata } from "@/lib/metadata";
import { PharmacyPage } from "./pharmacy-page";

export const metadata = pageMetadata({
  title: "Pharmacy details — MedikGet",
  description: "Address, opening hours, phone, stock, prices and reviews for this verified pharmacy.",
  ogTitle: "Pharmacy details — MedikGet",
  ogDescription: "Stock, prices, hours and reviews for a verified pharmacy.",
});

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PharmacyPage id={id} />;
}

import { pageMetadata } from "@/lib/metadata";
import { ForPharmacies } from "./for-pharmacies-page";

export const metadata = pageMetadata({
  title: "List your pharmacy — MedikGet",
  description: "Register your pharmacy on MedikGet, upload your stock and get found by nearby customers.",
  ogTitle: "List your pharmacy on MedikGet",
  ogDescription: "Get found by customers already looking for what you stock.",
});

export default function Page() {
  return <ForPharmacies />;
}

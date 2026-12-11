import { pageMetadata } from "@/lib/metadata";
import { Account } from "./account-page";

export const metadata = pageMetadata({
  title: "My account — MedikGet",
  description: "Your saved pharmacies and reviews on MedikGet.",
  ogTitle: "My account — MedikGet",
  ogDescription: "Saved pharmacies and your reviews.",
});

export default function Page() {
  return <Account />;
}

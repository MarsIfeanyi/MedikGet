import { pageMetadata } from "@/lib/metadata";
import { Owner } from "./owner-page";

export const metadata = pageMetadata({
  title: "Pharmacy dashboard — MedikGet",
  description: "Manage your outlets, stock, prices and reviews on MedikGet.",
  ogTitle: "Pharmacy dashboard — MedikGet",
  ogDescription: "Manage outlets, inventory and reviews.",
});

export default function Page() {
  return <Owner />;
}

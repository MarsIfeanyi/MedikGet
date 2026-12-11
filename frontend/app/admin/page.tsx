import { pageMetadata } from "@/lib/metadata";
import { Admin } from "./admin-page";

export const metadata = pageMetadata({
  title: "Admin — MedikGet",
  description: "Verify pharmacies, manage the medicine catalogue, moderate reviews and monitor MedikGet.",
  ogTitle: "Admin — MedikGet",
  ogDescription: "MedikGet operations console.",
});

export default function Page() {
  return <Admin />;
}

import { pageMetadata } from "@/lib/metadata";
import { Login } from "./login-page";

export const metadata = pageMetadata({
  title: "Sign in — MedikGet",
  description: "Sign in or create a MedikGet account to review pharmacies, save favourites or manage your pharmacy.",
  ogTitle: "Sign in — MedikGet",
  ogDescription: "Access your MedikGet account.",
});

export default function Page() {
  return <Login />;
}

import { redirect } from "next/navigation";

// The hero is now edited on the Homepage screen.
export default function HeroRedirect() {
  redirect("/dashboard/homepage");
}

import { permanentRedirect } from "next/navigation";

// Legacy URL: /galleries → /portfolio
export default function LegacyGalleries() {
  permanentRedirect("/portfolio");
}

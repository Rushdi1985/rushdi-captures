import { permanentRedirect } from "next/navigation";
import { legacyGalleryHref } from "@/lib/server/content";

// Legacy URL: /galleries/<galleryId> → /portfolio/<category>/<gallery>
export default async function LegacyGallery({ params }) {
  permanentRedirect((await legacyGalleryHref(params.album)) || "/portfolio");
}

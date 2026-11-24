import { permanentRedirect } from "next/navigation";
import { legacyGalleryHref } from "@/lib/server/content";

// Legacy URL: /galleries/<galleryId>/<albumId> → the gallery page, at that set.
export default async function LegacyAlbum({ params }) {
  const href = await legacyGalleryHref(params.album);
  permanentRedirect(href ? `${href}#set-${params.imageTable}` : "/portfolio");
}

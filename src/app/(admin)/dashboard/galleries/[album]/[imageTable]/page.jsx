import { redirect } from "next/navigation";

// Old dashboard URL (gallery → album) now opens the single gallery editor.
export default function OldAlbumEditor({ params }) {
  redirect(`/dashboard/galleries/${params.album}`);
}

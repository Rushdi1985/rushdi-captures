import { redirect } from "next/navigation";

// Old editor URL → new block editor (accepts id or slug).
export default function OldStoryEditor({ params }) {
  redirect(`/dashboard/stories/${params.title}`);
}

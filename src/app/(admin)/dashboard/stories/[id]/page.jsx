"use client";

import StoryEditor from "@/components/Admin/StoryEditor";

export default function EditStory({ params }) {
  return <StoryEditor id={params.id} />;
}

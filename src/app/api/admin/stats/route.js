import { NextResponse } from "next/server";
import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import Gallery from "@/models/Gallery/GalleryModel";
import Story from "@/models/Story/StoryModel";
import Contact from "@/models/Contact/ContactModel";
import ImageTable from "@/models/Gallery/ImageTable";
import Album from "@/models/Gallery/AlbumModel";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    // Auth check — replicate pattern from another protected GET (see /api/about)
    const user = await AuthUser(request);
    if (!user) {
      return NextResponse.json(
        { message: "Unauthorised" },
        { status: 401 }
      );
    }

    await connectToDb();

    const [
      galleryCount,
      storyCount,
      unreadCount,
      photoCount,
      recentContacts,
      featuredStory,
      recentGalleries,
    ] = await Promise.all([
      Gallery.countDocuments({}),
      Story.countDocuments({}),
      Contact.countDocuments({ read: false }),
      ImageTable.countDocuments({}),
      Contact.find({ read: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email subject createdAt read"),
      Story.findOne({ homeFeatured: true }).select("title slug featured1"),
      Gallery.find({})
        .sort({ createdAt: -1 })
        .limit(3)
        .select("title category coverImage createdAt"),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        galleries: galleryCount,
        stories: storyCount,
        unreadContacts: unreadCount,
        photos: photoCount,
        recentContacts,
        featuredStory,
        recentGalleries,
      },
    });
  } catch (error) {
    console.warn("Stats API error:", error.message);
    return NextResponse.json(
      { success: false, message: "Failed to load stats" },
      { status: 500 }
    );
  }
}

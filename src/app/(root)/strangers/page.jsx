import { getStrangersImages } from "@/service/albumService";
import StrangersGallery from "@/components/Portfolio/StrangersGallery/StrangersGallery";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Strangers | Rushdi Ashique — Ottawa Photographer" },
  description:
    "A series of candid street portraits. Strangers encountered, moments shared, faces remembered.",
};

export default async function StrangersPage() {
  const result = await getStrangersImages();
  const images = result?.data || [];
  return <StrangersGallery images={images} />;
}

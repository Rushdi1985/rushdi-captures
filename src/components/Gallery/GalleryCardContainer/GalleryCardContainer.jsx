import { getHighlights } from "@/service/homeService";
import Link from "next/link";
import "./GalleryCardContainer.css";

const GalleryCardContainer = async () => {
  const res = await getHighlights();
  const highlights = res?.data ?? [];

  if (!highlights.length) {
    return null;
  }

  return (
    <div className="gallery-section-container">
      <div className="row justify-content-center flex justify-center">
        {highlights.map((highlight, index) => {
          const hasExplicitOrder =
            typeof highlight.order === "number" && highlight.order > 0;
          const displayIndex = hasExplicitOrder ? highlight.order : index + 1;
          const formattedIndex = String(displayIndex).padStart(2, "0");

          return (
            <div
              key={highlight._id ?? `${highlight.title}-${index}`}
              className="col-lg col-md-6 item bg-img"
              style={{ backgroundImage: `url("${highlight.image}")` }}
            >
              <h6 className="numb">{formattedIndex}</h6>
              <h5>{highlight.title}</h5>
              <p>{highlight.description}</p>
              {highlight.ctaLink && (
                <Link
                  className="custom-font more main-color"
                  href={highlight.ctaLink}
                >
                  {highlight.ctaText || "Read More"}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GalleryCardContainer;

"use client";

import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

// Renders all story photos in a CSS-columns masonry, with description2 /
// description3 interspersed between photo groups for an editorial rhythm.
// featured1 is the hero background and is intentionally excluded here.
const StoryGallery = ({ photos = [], description2, description3 }) => {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  if (photos.length === 0) return null;

  // Split into two groups so a description can sit between them.
  const split = description2 ? Math.ceil(photos.length / 2) : photos.length;
  const firstGroup = photos.slice(0, split);
  const secondGroup = photos.slice(split);

  const renderGroup = (group, offset) => (
    <div className="storyMasonry">
      {group.map((src, i) => {
        const index = offset + i;
        return (
          <div
            key={index}
            className="storyMasonryItem"
            onClick={() => setLightboxIndex(index)}
          >
            {/* Plain <img>: CSS columns masonry needs natural heights;
                Cloudinary already serves optimized formats (f_auto). */}
            <img src={src} alt="" loading="lazy" />
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {renderGroup(firstGroup, 0)}

      {description2 && (
        <div className="story__desc">
          <p>{description2}</p>
        </div>
      )}

      {secondGroup.length > 0 && renderGroup(secondGroup, firstGroup.length)}

      {description3 && (
        <div className="story__desc">
          <p>{description3}</p>
        </div>
      )}

      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={photos.map((src) => ({ src }))}
        styles={{
          container: { backgroundColor: "rgba(28, 22, 15, 0.97)" },
          button: { color: "var(--rc-accent)" },
        }}
      />
    </>
  );
};

export default StoryGallery;

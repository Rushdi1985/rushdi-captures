"use client";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { useRef, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "./HomePortfolio.css";
const ZoomImage = ({ src, multipleSrc, ...rest }) => {
  const captionsRef = useRef(null);
  const [index, setIndex] = useState(false);

  const initialSlide = src ? [{ src }] : [];

  let slides = initialSlide;

  if (Array.isArray(multipleSrc)) {
    const slideSet = new Set(
      slides.concat(multipleSrc.map((imageSrc) => ({ src: imageSrc })))
    );
    slides = Array.from(slideSet);
  }

  return (
    <div className="portfolio__img">
      <OptimizeImage src={src} onClick={() => setIndex(true)} {...rest} />
      <Lightbox
        slides={slides}
        captions={{ ref: captionsRef }}
        on={{
          click: () => {
            (captionsRef.current?.visible
              ? captionsRef.current?.hide
              : captionsRef.current?.show)?.();
          },
        }}
        open={index}
        close={() => setIndex(false)}
        plugins={[Fullscreen, Slideshow, Thumbnails, Zoom, Captions]}
      />
    </div>
  );
};

export default ZoomImage;

"use client";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { useEffect, useState } from "react";

export default function PhotoLightbox({ slides, index, onClose }) {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    setReduce(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false);
  }, []);
  return (
    <Lightbox
      open
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Zoom, Captions, Counter]}
      animation={reduce ? { fade: 0, swipe: 0, zoom: 0 } : { fade: 400, swipe: 450 }}
      carousel={{ finite: slides.length < 3, preload: 2 }}
      captions={{ descriptionTextAlign: "center" }}
      counter={{ container: { style: { top: 0, bottom: "unset" } } }}
      controller={{ closeOnBackdropClick: true }}
      styles={{ container: { backgroundColor: "rgba(12, 10, 8, 0.97)" } }}
      labels={{ Previous: "Previous photograph", Next: "Next photograph", Close: "Close viewer" }}
    />
  );
}

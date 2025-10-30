"use client";
import React, { useRef, useState } from "react";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import Image from "next/image";

import "./SwiperSliderCard.css";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import usePhotoLoader from "../../PhotoLoader/PhotoLoader";

const SwiperSliderCard = ({ data = [] }) => {
  const slides = Array.isArray(data) ? data : [];
  const captionsRef = useRef(null);
  const [index, setIndex] = useState(-1);
  const photos = usePhotoLoader(slides);

  if (slides.length === 0) {
    return null;
  }

  const breakpoints = {
    320: {
      slidesPerView: 1,
      spaceBetween: 10,
    },
    480: {
      slidesPerView: 2,
      spaceBetween: 10,
    },
    640: {
      slidesPerView: 3,
      spaceBetween: 10,
    },
    768: {
      slidesPerView: 5,
      spaceBetween: 40,
    },
    1024: {
      slidesPerView: 7,
      spaceBetween: 50,
    },
  };

  const maxSlidesPerView = Object.values(breakpoints).reduce(
    (max, config) => Math.max(max, config.slidesPerView ?? 1),
    1
  );
  const canLoop = slides.length > maxSlidesPerView;

  return (
    <div className="Swiper_Slider_Card">
      <Swiper
        slidesPerView={4}
        spaceBetween={20}
        grabCursor={true}
        centeredSlides={true}
        loop={canLoop}
        speed={1200}
        autoplay={
          canLoop
            ? {
                delay: 5500,
                disableOnInteraction: false,
              }
            : false
        }
        breakpoints={breakpoints}
        modules={[Autoplay]}
      >
        {slides.map((item, idx) => (
          <SwiperSlide
            className="swiper__slide"
            key={idx}
            onClick={() => setIndex(idx)}
          >
            <Image
              src={item.image}
              className="swiper_image_card"
              alt=""
              width={500}
              height={500}
              style={{
                objectFit: "cover",
                width: "269px",
                height: "76vh",
              }}
            />
          </SwiperSlide>
        ))}
      </Swiper>

      <Lightbox
        slides={photos}
        captions={{ ref: captionsRef }}
        on={{
          click: () => {
            (captionsRef.current?.visible
              ? captionsRef.current?.hide
              : captionsRef.current?.show)?.();
          },
        }}
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        plugins={[Fullscreen, Slideshow, Thumbnails, Zoom, Captions]}
      />
    </div>
  );
};

export default SwiperSliderCard;

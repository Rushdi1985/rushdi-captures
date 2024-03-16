import { getCarouselImages } from "@/service/homeService";
import React from "react";
import SwiperSliderCard from "../Shared/Slider/SwiperSliderCard/SwiperSliderCard";
import GalleryCardContainer from "./GalleryCardContainer/GalleryCardContainer";

import "./GalleryHomeSection.css";

const GalleryHomeSection = async () => {
  const res = await getCarouselImages();
  const crousalData = res?.data;
  return (
    <>
      <section className="gallery-section" id="gallery">
        <GalleryCardContainer />
        {crousalData && crousalData.length !== 0 && (
          <SwiperSliderCard data={crousalData} />
        )}
      </section>
    </>
  );
};

export default GalleryHomeSection;

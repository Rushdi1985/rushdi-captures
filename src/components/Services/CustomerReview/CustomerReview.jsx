"use client";
import Container from "@/components/Shared/Container/Container";
import { sliderData } from "@/constants/customerReview";
import { BiSolidQuoteLeft } from "react-icons/bi";
import { GrFormNext, GrFormPrevious } from "react-icons/gr";

import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import Title from "@/components/Shared/Title/Title";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./CustomerReview.css";

const CustomerReview = () => {
  return (
    <Container className={"customer__review__container"}>
      <BiSolidQuoteLeft size={50} className="quote" />
      <hr />
      <Swiper
        spaceBetween={30}
        grabCursor={true}
        centeredSlides={true}
        loop={true}
        slidesPerView={1}
        autoplay={{
          delay: 2500,
          disableOnInteraction: false,
        }}
        className="customer__review__container__swiper"
        pagination={{
          clickable: true,
        }}
        navigation={{
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
          clickable: true,
        }}
        modules={[Autoplay, Pagination, Navigation]}
      >
        {sliderData.map((item, index) => (
          <SwiperSlide className="swiper__slide" key={index}>
            <Title text={item.title} className={"title"} />
            <p>{item.text}</p>
          </SwiperSlide>
        ))}
        <div className="slider-controler">
          <div className="swiper-button-prev slider-arrow">
            <GrFormPrevious size={30} />
          </div>
          <div className="swiper-button-next slider-arrow">
            <GrFormNext size={30} />
          </div>
          {/* <div className="swiper-pagination"></div> */}
        </div>
      </Swiper>
    </Container>
  );
};

export default CustomerReview;

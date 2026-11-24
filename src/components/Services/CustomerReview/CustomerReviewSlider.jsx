"use client";

import Title from "@/components/Shared/Title/Title";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { GrFormNext, GrFormPrevious } from "react-icons/gr";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const CustomerReviewSlider = ({ reviews }) => {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return null;
  }

  const canLoop = reviews.length > 1;

  return (
    <>
      <Swiper
        spaceBetween={30}
        grabCursor
        centeredSlides
        loop={canLoop}
        slidesPerView={1}
        autoplay={
          canLoop
            ? {
                delay: 4000,
                disableOnInteraction: false,
              }
            : false
        }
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
        {reviews.map((item) => (
          <SwiperSlide className="swiper__slide" key={item._id ?? item.title}>
            <div
              className="review__stars"
              aria-label={`${item.rating || 5} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  aria-hidden="true"
                  className={`review__star ${
                    s <= (item.rating || 5) ? "is-filled" : ""
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <Title text={item.title} className={"title"} />
            <p>{item.text}</p>
            {item.authorName && (
              <div className="review__author">
                <span className="review__author-name">
                  — {item.authorName}
                </span>
                {item.authorRole && (
                  <span className="review__author-role">{item.authorRole}</span>
                )}
              </div>
            )}
          </SwiperSlide>
        ))}
        <div className="slider-controler">
          <div className="swiper-button-prev slider-arrow" aria-label="previous review">
            <GrFormPrevious size={30} />
          </div>
          <div className="swiper-button-next slider-arrow" aria-label="next review">
            <GrFormNext size={30} />
          </div>
        </div>
      </Swiper>
    </>
  );
};

export default CustomerReviewSlider;

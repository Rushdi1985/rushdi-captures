import { garamond } from "@/constants/fonts";
import { getHomeReviews } from "@/service/homeService";
import CustomerReviewSlider from "./CustomerReviewSlider";
import "./CustomerReview.css";

const CustomerReview = async () => {
  const res = await getHomeReviews();
  const reviews = res?.data ?? [];

  if (!reviews.length) {
    return null;
  }

  return (
    <section className="customer__review">
      <div className="customer__review-head">
        <span className="customer__review-label">Kind Words</span>
        <h2 className={`customer__review-title ${garamond.className}`}>
          What Clients Say
        </h2>
        <span className="customer__review-divider" />
      </div>
      <CustomerReviewSlider reviews={reviews} />
    </section>
  );
};

export default CustomerReview;

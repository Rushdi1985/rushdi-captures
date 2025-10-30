import Container from "@/components/Shared/Container/Container";
import { getHomeReviews } from "@/service/homeService";
import { BiSolidQuoteLeft } from "react-icons/bi";
import CustomerReviewSlider from "./CustomerReviewSlider";
import "./CustomerReview.css";

const CustomerReview = async () => {
  const res = await getHomeReviews();
  const reviews = res?.data ?? [];

  if (!reviews.length) {
    return null;
  }

  return (
    <Container className={"customer__review__container"}>
      <BiSolidQuoteLeft size={50} className="quote" />
      <hr />
      <CustomerReviewSlider reviews={reviews} />
    </Container>
  );
};

export default CustomerReview;

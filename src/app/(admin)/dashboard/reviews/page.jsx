import ReviewsManager from "@/components/Dashboard/Reviews/ReviewsManager";
import { getHomeReviews } from "@/service/homeService";
import { Container } from "@mui/material";

export const metadata = {
  title: "Reviews - Dashboard",
  description: "Manage customer reviews",
};

const ReviewsPage = async () => {
  const response = await getHomeReviews();
  const reviews = response?.data ?? [];

  return (
    <Container sx={{ py: 4 }}>
      <ReviewsManager reviews={reviews} />
    </Container>
  );
};

export default ReviewsPage;

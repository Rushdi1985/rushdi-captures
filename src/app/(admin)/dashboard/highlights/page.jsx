import HighlightsManager from "@/components/Dashboard/Highlights/HighlightsManager";
import { getHighlights } from "@/service/homeService";
import { Container } from "@mui/material";

export const metadata = {
  title: "Highlights - Dashboard",
  description: "Manage home highlights",
};

const HighlightsPage = async () => {
  const response = await getHighlights();
  const highlights = response?.data ?? [];

  return (
    <Container sx={{ py: 4 }}>
      <HighlightsManager highlights={highlights} />
    </Container>
  );
};

export default HighlightsPage;

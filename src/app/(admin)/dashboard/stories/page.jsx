import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import StoriesBoard from "@/components/Dashboard/Stories/StoriesBoard";
import { getStories } from "@/service/homeService";
import { Button, Container } from "@mui/material";
import Link from "next/link";
import { LuSparkles } from "react-icons/lu";

const DashboardPortfolioPage = async () => {
  const data = await getStories();
  const stories = data?.data ?? [];

  return (
    <Container sx={{ pb: 6 }}>
      <AdminSectionHeader
        title="Stories & Features"
        subtitle="Curate breathtaking narratives with supporting imagery. Keep your stories updated and feature the best ones on the homepage."
        action={
          <Button
            component={Link}
            href="/dashboard/stories/add"
            variant="contained"
            size="large"
            sx={{ textTransform: "none", borderRadius: 999, px: 3 }}
            startIcon={<LuSparkles size={18} />}
          >
            New story
          </Button>
        }
      />
      <StoriesBoard stories={stories} />
    </Container>
  );
};

export default DashboardPortfolioPage;

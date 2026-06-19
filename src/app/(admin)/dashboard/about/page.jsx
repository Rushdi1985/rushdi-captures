import About from "@/components/Dashboard/About/About";
import AdminSectionHeader from "@/components/Dashboard/Layout/AdminSectionHeader";
import { getAbout } from "@/service/aboutService";
import { Container } from "@mui/material";

const DashboardAboutPage = async () => {
  const res = await getAbout();
  const data = res?.data;
  return (
    <Container>
      <AdminSectionHeader
        title="About"
        subtitle="Update your bio, profile photo, and accent colour"
      />
      {<About data={data} />}
    </Container>
  );
};

export default DashboardAboutPage;

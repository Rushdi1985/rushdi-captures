import About from "@/components/Dashboard/About/About";
import Title from "@/components/Shared/Title/Title";
import { getAbout } from "@/service/aboutService";
import { Container } from "@mui/material";

const DashboardAboutPage = async () => {
  const res = await getAbout();
  const data = res?.data;
  return (
    <Container>
      <Title
        text={"About Me"}
        styles={{ textAlign: "center", marginBottom: "10px" }}
      />
      {<About data={data} />}
    </Container>
  );
};

export default DashboardAboutPage;

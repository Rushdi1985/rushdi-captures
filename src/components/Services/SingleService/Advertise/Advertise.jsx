import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";

const Advertise = ({ data }) => {
  return (
    <Container
      styles={{
        backgroundImage: `url(${data?.banner})`,
        width: "90%",
        margin: "6vw auto",
      }}
    >
      <div
        style={{ textAlign: "center", maxWidth: "800px", margin: "6vw auto" }}
      >
        <Title text={data?.bannerTitle} />
        <Button text={"Learn More"} />
      </div>
    </Container>
  );
};

export default Advertise;

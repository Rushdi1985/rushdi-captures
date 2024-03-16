import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import Title from "@/components/Shared/Title/Title";
import { getAbout } from "@/service/aboutService";
import "./AboutHero.css";
const AboutHero = async () => {
  const res = await getAbout();
  const data = res?.data;
  return (
    data && (
      <Container className={"about__hero__container"}>
        <Title text="ABOUT ME" />
        <div className="about__hero">
          <OptimizeImage
            src={data?.photos}
            sizes="(min-width: 1440px) 920px, (min-width: 1000px) 66.67vw, calc(80vw - 80px)"
            maxWidth={"100%"}
            aspectRatio="16/9"
          />
          <p style={{ color: "#fff" }}>{data?.text}</p>
          <Button text={"get in touch"} />
        </div>
      </Container>
    )
  );
};

export default AboutHero;

import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { getAbout } from "@/service/aboutService";
import Link from "next/link";
import "./AboutHome.css";
const AboutHome = async () => {
  const res = await getAbout();
  const data = res?.data;
  return (
    <Container
      className={"about__home__container"}
      styles={{
        backgroundImage: `url(${data?.photos}`,
      }}
    >
      <div className="about__home__text">
        <Title text="ABOUT RUSHDI ASHIQUE" />
        <p style={{ color: `${data?.color || "#a4a7b1"}` }}>{data?.text}</p>
        <Link href={"/contact"}>
          <Button text={"Schedule a Free Consultation"} />
        </Link>
      </div>
    </Container>
  );
};

export default AboutHome;

{
  /* <div className="about__image">
        <OptimizeImage
          src="/assets/photographer-9.webp"
          alt=""
          sizes="100vw"
          maxWidth={"100%"}
          styles={{
            objectFit: "cover",
            width: "100%",
            maxHeight: "850px",
            position: "absolute",
          }}
        />
      </div> */
}

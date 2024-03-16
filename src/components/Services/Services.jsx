import HomeServices from "../Home/HomeServices/HomeServices";
import Button from "../Shared/Button/Button";
import Container from "../Shared/Container/Container";
import Title from "../Shared/Title/Title";
import "./Services.css";

const Services = () => {
  return (
    <Container>
      <Title text="SERVICES" className={"services__title"} />
      <HomeServices />
      <Button text={"Get started"} className={'services__btn'}/>
    </Container>
  );
};

export default Services;

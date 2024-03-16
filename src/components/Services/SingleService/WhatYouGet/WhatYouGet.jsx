import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import "./WhatYouGet.css";

const WhatYouGet = ({ data }) => {
  return (
    <Container className={"get__container"}>
      <Title text="WHAT YOU GET" />
      <ul>
        {/* <li>Photography</li>
        <li>Editing</li>
        <li>Video</li>
        <li>Web Design</li>
        <li>Print</li> */}
        {data?.serviceItems?.map((item) => (
          <li key={item?._id}>{item}</li>
        ))}
      </ul>
    </Container>
  );
};

export default WhatYouGet;

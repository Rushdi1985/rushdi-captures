import PortfolioCard from "@/components/Home/HomePortfolio/PortfolioCard";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { getGalleries } from "@/service/storiesData";
import { Box, Button, Divider } from "@mui/material";

import Link from "next/link";

export const revalidate = 0;

const DashboardGalleyPage = async ({ searchParams }) => {
  const size = 3;
  const page = +searchParams?.page || 1;
  const gallery = await getGalleries(page, size);
  const { data, count } = await gallery;
  const pages = Math.ceil(count / size);

  return (
    <>
      <Link
        style={{
          padding: "1rem 1.5rem",
          position: "relative",
        }}
        href={{
          pathname: "/dashboard/galleries/add",
        }}
      >
        <Button
          variant="contained"
          sx={{
            m: 1,
            position: "fixed",
            top: "60px",
            right: "0",
            width: "fit-content",
          }}
          color="success"
          size="small"
          align="right"
        >
          {" "}
          Add New Gallery
        </Button>
      </Link>
      <Title styles={{ textAlign: "center", marginTop: "10px" }}>
        Dashboard Galleries
      </Title>
      <Divider />
      <Container>
        <Box className="portfolio__cards">
          {data &&
            data?.map((item, index) => (
              <PortfolioCard
                isAdmin={true}
                key={index}
                item={item}
                href={`/dashboard/galleries/${item._id}`}
              />
            ))}
        </Box>
        {page < pages && (
          <Link href={`/dashboard/galleries?page=${page + 1}`}>
            <Button
              variant="contained"
              color="success"
              size="large"
              sx={{
                textAlign: "center",
                display: "block",
                width: "fit-content",
                mx: "auto",
                mt: "1rem",
              }}
            >
              load more
            </Button>
          </Link>
        )}
      </Container>
      {/* </Box> */}
    </>
  );
};

export default DashboardGalleyPage;

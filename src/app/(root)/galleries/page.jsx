import Portfolio from "@/components/Portfolio/Portfolio";
import ContactForm from "@/components/Shared/ContactForm/ContactForm";
import { getGalleries } from "@/service/storiesData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galleries - Rushdi",
  description: "Galleries",
};

const GalleryPage = async ({ searchParams }) => {
  const page = +searchParams?.page || 1;
  const size = 9;
  const fetchData = await getGalleries(page, size);
  const { data, count } = fetchData;
  const pages = Math.ceil(count / size);

  return (
    <>
      {/* <Suspense fallback={<LoadingSkeleton width={"25%"} itemCount={3} />}> */}
      <Portfolio items={data} pages={pages} page={page} />
      {/* </Suspense> */}
      <ContactForm />
    </>
  );
};

export default GalleryPage;

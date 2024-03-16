// import CustomTable from "@/components/Dashboard/Portfolio/CustomTable";
const CustomTable = dynamic(
  () => import("@/components/Dashboard/Portfolio/CustomTable"),
  {
    loading: () => <FullScreenLoading />,
  }
);
import FullScreenLoading from "@/components/Shared/Loader/FullScreenLoading";
import { getStories } from "@/service/homeService";
import dynamic from "next/dynamic";

// import Button from 'mui-material/Button';

const DashboardPortfolioPage = async () => {
  const columns = [
    { id: "title", label: "Title" },
    { id: "description1", label: "Description1" },
    { id: "description2", label: "Description2" },
    { id: "description3", label: "Description3" },
    { id: "featured1", label: "Featured 1" },
    { id: "featured2", label: "Featured 2" },
    { id: "featured3", label: "Featured 3" },
    { id: "location", label: "Location" },
    { id: "homeFeatured", label: "Home Featured" },
  ];

  const data = await getStories();
  return <>{<CustomTable data={data} columns={columns} />}</>;
};

export default DashboardPortfolioPage;

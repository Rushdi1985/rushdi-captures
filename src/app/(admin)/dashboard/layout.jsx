import PersistentDrawerLeft from "@/components/Dashboard/Drawer/PersistentDrawerLeft";
import ThemeRegistry from "@/libs/ThemeRegistry/ThemeRegistry";

export const metadata = {
  title: "Dashboard",
  description: "Dashboard",
};
const DashBoardLayout = ({ children }) => {
  return (
    <>
      <ThemeRegistry>
        <PersistentDrawerLeft>{children}</PersistentDrawerLeft>
      </ThemeRegistry>
      {/* {children} */}
    </>
  );
};

export default DashBoardLayout;

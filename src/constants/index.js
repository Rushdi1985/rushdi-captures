import { AiOutlineHistory, AiOutlineHome } from "react-icons/ai";
import { FaBookReader } from "react-icons/fa";
import { LuGalleryHorizontalEnd } from "react-icons/lu";
import { RiHomeSmileFill } from "react-icons/ri";

export const drawerData = [
    {
      href: "/dashboard",
      text: "Home",
      icons: <AiOutlineHome size={24} />,
      children: [
        {
          href: "/dashboard/hero",
          text: "Hero",
          icons: <RiHomeSmileFill size={24} />,
        },
      ],
    },
    {
      href: "/dashboard/galleries",
      text: "Galleries",
  
      icons: <LuGalleryHorizontalEnd size={24} />,
    },
    {
      href: "/dashboard/about",
      text: "About",
      icons: <FaBookReader size={24} />,
    },
    // {
    //   href: "/dashboard/services",
    //   text: "Services",
    //   icons: <FaServicestack size={24} />,
    // },
    {
      href: "/dashboard/stories",
      text: "Stories",
      icons: <AiOutlineHistory size={24} />,
    },
    // {
    //   href: "/dashboard/review",
    //   text: "Review",
    //   icons: <FaRegGrinStars size={24} />,
    // },
  ];
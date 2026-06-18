import {
  LuLayoutDashboard,
  LuPanelTop,
  LuSparkles,
  LuStar,
  LuImage,
  LuScroll,
  LuInfo,
  LuMail,
  LuSettings,
} from "react-icons/lu";

export const drawerData = [
  {
    title: "Overview",
    items: [
      {
        href: "/dashboard",
        text: "Overview",
        icon: <LuLayoutDashboard size={20} />,
      },
    ],
  },
  {
    title: "Homepage",
    items: [
      {
        href: "/dashboard/hero",
        text: "Hero Banner",
        icon: <LuPanelTop size={20} />,
      },
      {
        href: "/dashboard/highlights",
        text: "Highlights",
        icon: <LuSparkles size={20} />,
      },
      {
        href: "/dashboard/reviews",
        text: "Testimonials",
        icon: <LuStar size={20} />,
      },
    ],
  },
  {
    title: "Portfolio",
    items: [
      {
        href: "/dashboard/galleries",
        text: "Galleries",
        icon: <LuImage size={20} />,
      },
      {
        href: "/dashboard/stories",
        text: "Stories",
        icon: <LuScroll size={20} />,
      },
    ],
  },
  {
    title: "Company",
    items: [
      {
        href: "/dashboard/about",
        text: "About",
        icon: <LuInfo size={20} />,
      },
      {
        href: "/dashboard/contacts",
        text: "Contacts",
        icon: <LuMail size={20} />,
      },
      {
        href: "/dashboard/settings",
        text: "Settings",
        icon: <LuSettings size={20} />,
      },
    ],
  },
];

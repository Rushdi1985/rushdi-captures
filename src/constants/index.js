import {
  LuLayoutDashboard,
  LuLayoutTemplate,
  LuImage,
  LuTags,
  LuScroll,
  LuCalendarCheck,
  LuUser,
  LuStar,
  LuMail,
  LuLibrary,
  LuSettings,
} from "react-icons/lu";

// Dashboard sidebar, grouped by what the owner is trying to do.
export const drawerData = [
  {
    title: "Overview",
    items: [{ href: "/dashboard", text: "Overview", icon: <LuLayoutDashboard size={20} /> }],
  },
  {
    title: "Website",
    items: [
      { href: "/dashboard/homepage", text: "Homepage", icon: <LuLayoutTemplate size={20} /> },
      { href: "/dashboard/galleries", text: "Galleries", icon: <LuImage size={20} /> },
      { href: "/dashboard/categories", text: "Categories", icon: <LuTags size={20} /> },
      { href: "/dashboard/stories", text: "Stories", icon: <LuScroll size={20} /> },
      { href: "/dashboard/sessions", text: "Sessions", icon: <LuCalendarCheck size={20} /> },
      { href: "/dashboard/about", text: "About", icon: <LuUser size={20} /> },
      { href: "/dashboard/reviews", text: "Testimonials", icon: <LuStar size={20} /> },
    ],
  },
  {
    title: "Clients",
    items: [{ href: "/dashboard/contacts", text: "Inquiries", icon: <LuMail size={20} /> }],
  },
  {
    title: "Tools",
    items: [
      { href: "/dashboard/media", text: "Photo library", icon: <LuLibrary size={20} /> },
      { href: "/dashboard/settings", text: "Settings", icon: <LuSettings size={20} /> },
    ],
  },
];

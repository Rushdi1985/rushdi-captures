import { baseURL } from "@/constants/getCookies";
import { fetchWithFallback } from "./request";

export const getSettings = async () =>
  fetchWithFallback(
    `${baseURL}/api/settings`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: { revalidate: 60, tags: ["settings"] },
    },
    () => ({
      success: true,
      data: {
        phone: "+1 613 220 1165",
        email: "rushdi.ashique@gmail.com",
        location: "Ottawa, Ontario, Canada",
        instagram: "",
        facebook: "",
        linkedin: "",
        bookingUrl: "",
        bookingActive: false,
      },
    }),
    "getSettings"
  );

import { baseURL } from "@/constants/getCookies";
import { fetchWithFallback } from "./request";

export const getAbout = async () => {
  return fetchWithFallback(
    `${baseURL}/api/about`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: { revalidate: 1, tags: ["about"] },
      // cache: "no-store",
    },
    () => ({ success: false, data: null }),
    "getAbout"
  );
};

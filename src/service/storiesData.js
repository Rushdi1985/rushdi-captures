import { authHeaders, baseURL } from "@/constants/getCookies";
import { fetchWithFallback } from "./request";

export const postGallery = async (props) => {
  try {
    const data = await fetch(`${baseURL}/api/gallery`, {
      body: JSON.stringify(props),
      method: "POST",
      headers: authHeaders,
    });
    const res = await data?.json();
    return res;
  } catch (error) {
    console.log("error from postGallery", error);
  }
};
// http://localhost:3000/api/services/testing
export const singleStory = async (slug) => {
  return fetchWithFallback(
    `${baseURL}/api/story/${slug}`,
    {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
      next: {
        revalidate: 3600,
        tags: ["story"],
      },
      // cache:"no-store"
    },
    () => ({ success: false, data: null }),
    "singleStory"
  );
};
export const getGalleries = async (category = null, page = 1, size = 20) => {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (category) query.append("category", category);
  return fetchWithFallback(
    `${baseURL}/api/gallery?${query.toString()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: {
        revalidate: 3600,
        tags: ["gallery"],
      },
      // cache: "no-store",
    },
    () => ({ success: false, data: [], count: 0 }),
    "getGalleries"
  );
};

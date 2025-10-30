import { authHeaders, baseURL } from "@/constants/getCookies";
import { fetchWithFallback } from "./request";

export const getHeroImage = async () => {
  return fetchWithFallback(
    `${baseURL}/api/home/hero/img`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: { revalidate: 3600, tags: ["hero"] },
    },
    () => ({ success: false, image: null }),
    "getHeroImage"
  );
};

export const updateSeries = async ({ _id, ...data }) => {
  try {
    const response = await fetch(`${baseURL}/api/home/latest-series`, {
      body: JSON.stringify(data),
      method: "POST",
      // headers: { "Content-Type": "application/json" },
      headers: authHeaders,
    });
    return response;
  } catch (error) {
    console.log("error from updateSeries", error);
  }
};

export const getStories = async (page, size, exceptSlug) => {
  const query = new URLSearchParams();
  if (page) query.set("page", page);
  if (size) query.set("size", size);
  if (exceptSlug) query.set("exceptSlug", exceptSlug);

  const queryString = query.toString();
  const endpoint = queryString
    ? `${baseURL}/api/story?${queryString}`
    : `${baseURL}/api/story`;

  return fetchWithFallback(
    endpoint,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        tags: ["story"],
      },
    },
    () => ({ success: false, data: [], count: 0 }),
    "getStories"
  );
};

export const postStory = async (data) => {
  try {
    const response = await fetch(`${baseURL}/api/story`, {
      body: JSON.stringify(data),
      method: "POST",
      headers: authHeaders,
    });

    return response.json();
  } catch (error) {
    console.log("error from postStory", error);
  }
};

export const getFeaturedPortfolio = async () => {
  return fetchWithFallback(
    `${baseURL}/api/home/featured-galleries`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 1,
        tags: ["story"],
      },
      // cache: "no-store",
    },
    () => ({ success: false, data: null }),
    "getFeaturedPortfolio"
  );
};

export const getCarouselImages = async () => {
  return fetchWithFallback(
    `${baseURL}/api/craousal`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 10,
        tags: ["imageTable"],
      },
      // cache: "no-store",
    },
    () => ({ success: false, data: [] }),
    "getCarouselImages"
  );
};

export const getHighlights = async () => {
  return fetchWithFallback(
    `${baseURL}/api/home/highlights`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 60,
        tags: ["home-highlights"],
      },
    },
    () => ({ success: false, data: [] }),
    "getHighlights"
  );
};

export const getHomeReviews = async () => {
  return fetchWithFallback(
    `${baseURL}/api/home/reviews`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 60,
        tags: ["home-reviews"],
      },
    },
    () => ({ success: false, data: [] }),
    "getHomeReviews"
  );
};

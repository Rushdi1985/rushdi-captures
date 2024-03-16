import { authHeaders, baseURL } from "@/constants/getCookies";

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
  try {
    const res = await fetch(`${baseURL}/api/story/${slug}`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
      next: {
        revalidate: 3600,
        tags: ["story"],
      },
      // cache:"no-store"
    });

    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await res.json();
    return data;
  } catch (error) {
    console.log("error from singleStory", error);     
  }
};
export const getGalleries = async (page = 1, size = 3) => {
  try {
    const response = await fetch(
      `${baseURL}/api/gallery?page=${page}&size=${size}`,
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
      }
    );
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getGalleries", error);
  }
};

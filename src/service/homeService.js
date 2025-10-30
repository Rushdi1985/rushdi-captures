import { authHeaders, baseURL } from "@/constants/getCookies";

export const getHeroImage = async () => {
  try {
    const response = await fetch(`${baseURL}/api/home/hero/img`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: { revalidate: 3600, tags: ["hero"] },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getHeroImage", error);
  }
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
  try {
    const response = await fetch(
      `${baseURL}/api/story?page=${page}&size=${size}&exceptSlug=${exceptSlug}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        method: "GET",
        next: {
          tags: ["story"],
        },
      }
    );
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getStories", error);
  }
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
  try {
    const response = await fetch(`${baseURL}/api/home/featured-galleries`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 1,
        tags: ["story"],
      },
      // cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getFeaturedPortfolio", error);
  }
};

export const getCarouselImages = async () => {
  try {
    const response = await fetch(`${baseURL}/api/craousal`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 10,
        tags: ["imageTable"],
      },
      // cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getFeaturedPortfolio", error);
  }
};

export const getHighlights = async () => {
  try {
    const response = await fetch(`${baseURL}/api/home/highlights`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 60,
        tags: ["home-highlights"],
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getHighlights", error);
  }
};

export const getHomeReviews = async () => {
  try {
    const response = await fetch(`${baseURL}/api/home/reviews`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 60,
        tags: ["home-reviews"],
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getHomeReviews", error);
  }
};

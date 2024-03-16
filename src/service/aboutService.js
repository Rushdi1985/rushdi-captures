import { baseURL } from "@/constants/getCookies";

export const getAbout = async () => {
  try {
    const response = await fetch(`${baseURL}/api/about`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: { revalidate: 1, tags: ["about"] },
      // cache: "no-store",
    });
    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }
    const data = await response.json();
 
    return data;
  } catch (error) {
    console.log("error from getAbout", error);
  }
};

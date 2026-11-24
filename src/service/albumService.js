import { baseURL } from "@/constants/getCookies";
import { fetchWithFallback } from "./request";

export const getAlbum = async (id) => {
  return fetchWithFallback(
    `${baseURL}/api/gallery/album?id=${id}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",

      next: {
        revalidate: 3600,
        tags: ["album"],
      },
    },
    () => ({ success: false, data: [], galleryTitle: "" }),
    "getAlbum"
  );
};

export const getImages = async (imageTable) => {
  return fetchWithFallback(
    `${baseURL}/api/gallery/album/${imageTable}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 3600,
        tags: ["imageTable"],
      },
    },
    () => ({ success: false, data: [] }),
    "getImages"
  );
};

export const getStrangersImages = async () =>
  fetchWithFallback(
    `${baseURL}/api/strangers`,
    {},
    () => ({ success: false, data: [] }),
    "getStrangersImages"
  );

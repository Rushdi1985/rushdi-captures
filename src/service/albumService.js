import { baseURL } from "@/constants/getCookies";

export const getAlbum = async (id) => {
  try {
    const response = await fetch(`${baseURL}/api/gallery/album?id=${id}`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",

      next: {
        revalidate: 3600,
        tags: ["album"],
      },
    });
    if(!response.ok) {
      throw new Error('Failed to fetch data');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from getAlbum", error);
  }
};

export const getImages = async (imageTable) => {
  try {
    
    const res = await fetch(`${baseURL}/api/gallery/album/${imageTable}`, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "GET",
      next: {
        revalidate: 3600,
        tags: ["imageTable"],
      },
    });
    // if(!res.ok) {
    //   throw new Error('Failed to fetch data');
    // }
    const data = await res.json();
    return data;
  } catch (error) {
    console.log("error from getImages", error);            
  }
};

import { authHeaders, baseURL } from "@/constants/getCookies";

export const userData = async () => {
  try {
    const response = await fetch(`${baseURL}/api/auth/me`, {
      headers: authHeaders,
      method: "GET",
      cache: "no-store",
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("error from userData", error);    
  }
};
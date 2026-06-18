import { getCookie } from "cookies-next";

export const getAuthHeaders = () => {
  const token = getCookie("token") || "";
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};
export const authHeaders = getAuthHeaders();

const resolveBaseURL = () => {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  const explicitUrl =
    process.env.NEXT_PUBLIC_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL;

  if (explicitUrl) {
    return explicitUrl.startsWith("http")
      ? explicitUrl
      : `https://${explicitUrl}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  if (process.env.RENDER_INTERNAL_HOSTNAME && process.env.PORT) {
    return `http://${process.env.RENDER_INTERNAL_HOSTNAME}:${process.env.PORT}`;
  }

  return "http://localhost:3000";
};

export const baseURL = resolveBaseURL();

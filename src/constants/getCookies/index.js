
import { getCookie } from 'cookies-next';
export const token = getCookie("token")||"";

export const authHeaders = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
};

export const baseURL = process.env.NEXT_PUBLIC_URL;

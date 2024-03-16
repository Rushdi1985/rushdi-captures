import { Cormorant_Garamond, Open_Sans, Poppins } from "next/font/google";

export const garamond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap", preload: true,
});

export const open = Open_Sans({ subsets: ["latin"],weight: ["300","400", "500", "600", "700","800"],           display: "swap" ,preload: true,});

import Footer from "@/components/Footer/Footer";
import { open } from "@/constants/fonts";
import { getSettings } from "@/service/settingsService";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata = {
  title: {
    default: "Rushdi Ashique — Ottawa Photographer",
    template: "%s | Rushdi Ashique",
  },
  description:
    "Professional photographer based in Ottawa, Ontario. Specializing in portraits, families, events, concerts, nature, and documentary photography.",
  keywords: [
    "Ottawa photographer",
    "portrait photographer Ottawa",
    "event photographer Ottawa",
    "documentary photography",
    "Rushdi Ashique",
  ],
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: "https://www.rushdicaptures.com",
    siteName: "Rushdi Ashique Photography",
  },
};

export default async function RootLayout({ children }) {
  const settingsResult = await getSettings();
  const settings = settingsResult?.data || {};

  return (
    <html lang="en">
      <body className={open.className}>
        {children}
        <Footer settings={settings} />
        <Toaster
          containerStyle={{
            zIndex: 9999,
            top: "100px",
          }}
          gutter={80}
          toastOptions={{
            duration: 2000,
            style: {
              wordBreak: "break-word",
            },
          }}
        />
      </body>
    </html>
  );
}

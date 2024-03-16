import Footer from "@/components/Footer/Footer";
import { open } from "@/constants/fonts";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata = {
  title: "Rushdi Ashique",
  description: "Captures Through the eyes of Rushdi Ashique",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={open.className}>
        {children}
        <Footer />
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

import { display, sans } from "@/constants/fonts";
import { Toaster } from "react-hot-toast";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Rushdi Ashique — Photographer in Ottawa",
    template: "%s | Rushdi Ashique Photography",
  },
  description:
    "Rushdi Ashique is an Ottawa photographer creating portraits, family, maternity, event and documentary photographs with a storyteller's eye.",
  applicationName: "Rushdi Captures",
  formatDetection: { telephone: false },
};

export const viewport = {
  themeColor: "#EAE4DB",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-CA" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint (enables scroll reveals). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className={sans.className}>
        {children}
        <Toaster
          containerStyle={{ zIndex: 9999, top: 88 }}
          toastOptions={{ duration: 3000, style: { wordBreak: "break-word" } }}
        />
      </body>
    </html>
  );
}

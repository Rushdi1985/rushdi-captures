import Link from "next/link";
import { garamond } from "@/constants/fonts";
import "./not-found.css";

export const metadata = {
  title: { absolute: "Page Not Found | Rushdi Ashique" },
};

export default function NotFound() {
  return (
    <div className="nf">
      <div className="nfContent">
        <span className="nfEyebrow">404</span>
        <h1 className={`nfTitle ${garamond.className}`}>Frame Not Found</h1>
        <p className="nfText">
          This moment seems to have moved on. Let&apos;s find you something worth
          seeing.
        </p>
        <div className="nfLinks">
          <Link href="/" className="nfPrimary">
            Back to Home
          </Link>
          <Link href="/galleries" className="nfSecondary">
            View Portfolio →
          </Link>
        </div>
      </div>
    </div>
  );
}

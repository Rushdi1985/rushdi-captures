import { Suspense } from "react";

export const metadata = { robots: { index: false, follow: false } };

// The page reads search params on the client; Suspense keeps the build static-safe.
export default function AuthLayout({ children }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

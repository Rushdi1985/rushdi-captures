// SAFETY DEFAULT — review preview unless explicitly switched to live data.
// Without SITE_MODE=live the build runs on in-memory sample data: it never
// connects to MongoDB, never sends email, never uploads to or deletes from
// Cloudinary, and the dashboard is read-only on deployed builds. Values are
// inlined at build time, so they hold whatever the hosting environment
// variables contain.
const LIVE = process.env.SITE_MODE === "live";

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: LIVE ? {} : { DATA_MODE: "fixtures", REVIEW_DEMO: "1", NEXT_PUBLIC_REVIEW_DEMO: "1" },
  // images: {
  //   domains: ["res.cloudinary.com"],
  // },
  images: {
    loader: "custom",
    loaderFile: "./src/libs/cloudinaryLoader.js",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  swcMinify: true,
  modularizeImports: {
    '@mui/icons-material': {
      transform: '@mui/icons-material/{{member}}',
    },
  },
};

module.exports = nextConfig;

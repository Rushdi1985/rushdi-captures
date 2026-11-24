// Optional review preview: build with SITE_MODE=review to run on in-memory
// sample data (no database, email, uploads; read-only dashboard).
// Default: normal site using the configured database.
const REVIEW = process.env.SITE_MODE === "review";

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: REVIEW ? { DATA_MODE: "fixtures", REVIEW_DEMO: "1", NEXT_PUBLIC_REVIEW_DEMO: "1" } : {},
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

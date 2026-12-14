import type { NextConfig } from "next";
import { assertProductionEnv } from "@demo/lead-form/build-check";

// ENV-01: a production build without the required secrets fails here.
assertProductionEnv();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;

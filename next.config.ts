import type { NextConfig } from "next";

// Static export, so it can sit on any host.
// For kemalrahman.com/brief, build with BASE_PATH=/brief
const config: NextConfig = {
  output: "export",
  basePath: process.env.BASE_PATH ?? "",
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "" },
  devIndicators: false,
};

export default config;

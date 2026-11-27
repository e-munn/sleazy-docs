import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The parent folder holds the shared install and Sleazy's source.
  turbopack: { root: resolve("..") },
  transpilePackages: ["sleazy-docs"],
  // The page reads these files while serving, so they must ship with the build.
  outputFileTracingIncludes: { "/": ["./src/app/*.css", "./src/components/**"] },
};

export default nextConfig;

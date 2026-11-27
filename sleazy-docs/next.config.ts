import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: resolve(".."),
  // The parent folder holds the shared install and Sleazy's source.
  turbopack: { root: resolve("..") },
  transpilePackages: ["sleazy-docs"],
  // Pages read these files while serving, so they must ship with the build.
  outputFileTracingIncludes: {
    "/": ["./src/components/**", "./src/lib/utils.ts", "./content/**", "./order/**", "../hatch/src/**", "../text-loaders/src/components/**"],
    "/hatch": ["../hatch/src/**"],
    "/inkling": ["../text-loaders/src/components/**"],
    "/ai": ["./src/components/ai-elements/*.tsx", "./order/**"],
    "/shadcn": ["./content/**", "./order/**"],
    "/lib/*": ["./src/components/gallery/**", "./src/components/ui/**","./src/components/imported/magicui/**", "./src/lib/utils.ts"],
  },
};

export default nextConfig;

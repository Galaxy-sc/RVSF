import path from "node:path";
import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,

  agentRules: false,
  experimental: { agentUpgrade: false },
  reactStrictMode: true,

  turbopack: {
    root: path.resolve(__dirname),
  },

  outputFileTracingRoot: path.resolve(__dirname),

  // GitHub Pages project-site base path
  basePath: process.env.PAGES_BASE_PATH || "",
};

export default config;

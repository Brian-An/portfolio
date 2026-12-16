import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/gallery/**", search: "" },
      { pathname: "/logo/**", search: "" },
      { pathname: "/projects/**", search: "" },
    ],
  },
};

export default nextConfig;

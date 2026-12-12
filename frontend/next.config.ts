import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/genai-repository", destination: "/genai-project-structure#index-management", permanent: true }];
  },
  output: "standalone",
};

export default nextConfig;

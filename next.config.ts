import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp", "canvas", "fluent-ffmpeg"],
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    ...(process.env.NEXT_PUBLIC_LAN_IP ? [process.env.NEXT_PUBLIC_LAN_IP] : []),
  ],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;

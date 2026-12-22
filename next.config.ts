import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/lead": ["./public/marca/logo-polvo-wordcom.png"],
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Conserva 127.0.0.1 como origen en las redirecciones del middleware.
  skipMiddlewareUrlNormalize: true,
};

export default config;

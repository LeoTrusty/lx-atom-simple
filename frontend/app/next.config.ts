import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "standalone",
  // Monorepo: include workspace packages in the standalone trace.
  outputFileTracingRoot: path.join(__dirname, "../.."),
};

export default nextConfig;

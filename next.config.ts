import os from "node:os";
import type { NextConfig } from "next";

// This machine's LAN IPv4 addresses (e.g. 192.168.1.20). In development, Next.js
// blocks dev resources (HMR, etc.) for hosts other than localhost; allowing our
// own LAN IPs lets you open the dev server from a phone on the same network.
// Computed at startup, so nothing machine-specific is committed.
const lanHosts = Object.values(os.networkInterfaces())
  .flat()
  .filter((a) => a && a.family === "IPv4" && !a.internal)
  .map((a) => a!.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: lanHosts,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

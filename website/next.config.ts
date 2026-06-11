import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Serve the SW dynamically so Firebase env vars are injected.
        // beforeFiles runs before public/ static files, taking precedence.
        { source: '/firebase-messaging-sw.js', destination: '/api/fcm-sw' },
      ],
    }
  },
};

export default nextConfig;

import { defineConfig } from "vite";

// When running locally (outside Docker), set:
//   BACKEND_URL=http://localhost:8000
//   AI_ENGINE_URL=http://localhost:8001
const BACKEND_URL    = process.env.BACKEND_URL    ?? "http://backend:8000";
const AI_ENGINE_URL  = process.env.AI_ENGINE_URL  ?? "http://ai-engine:8001";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/backend-api": {
        target: BACKEND_URL,
        rewrite: (path) => path.replace(/^\/backend-api/, ""),
        // Required for MJPEG streaming – disable response buffering
        configure: (proxy) => {
          proxy.on("proxyReq", (_proxyReq, req) => {
            if (req.url?.includes("/stream")) {
              req.socket.setTimeout(0);
            }
          });
        },
      },
      "/ai-api": {
        target: AI_ENGINE_URL,
        rewrite: (path) => path.replace(/^\/ai-api/, ""),
      },
    },
  },
});

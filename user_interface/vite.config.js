import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const host = env.EDGE_HOST || "0.0.0.0";
  const port = Number(env.EDGE_FRONTEND_PORT) || 5173;

  const backendPort = Number(env.EDGE_BACKEND_PORT || process.env.EDGE_BACKEND_PORT) || 5001;
  const backendTarget = `http://127.0.0.1:${backendPort}`;
  const inferenceTarget = "http://127.0.0.1:8000";

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      host,
      port,
      strictPort: true,
      hmr: {
        overlay: false,
      },
      proxy: {
        "/api": { target: backendTarget, changeOrigin: true },
        "/ws": { target: backendTarget, ws: true, changeOrigin: true },
        "/streams": { target: backendTarget, changeOrigin: true },
        "/inference": { target: inferenceTarget, changeOrigin: true },
      },
    },
    preview: {
      host,
      port,
      proxy: {
        "/api": { target: backendTarget, changeOrigin: true },
        "/ws": { target: backendTarget, ws: true, changeOrigin: true },
        "/streams": { target: backendTarget, changeOrigin: true },
        "/inference": { target: inferenceTarget, changeOrigin: true },
      },
    },
  };
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";

export default defineConfig({
  // GitHub Pages serves this project from /Flash-Canvas/, not the domain root.
  base: "/Flash-Canvas/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Use a distinct filename so the legacy public/sw.js is not mistaken for
      // the generated Workbox service worker during the build.
      filename: "service-worker.js",
      includeAssets: ["favicon.ico"],
      manifest: {
        name: "Flash Cards",
        short_name: "FlashCards",
        description: "Language practice flashcards tool",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#6366F1",
        icons: [
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

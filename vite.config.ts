/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// GitHub Pages phục vụ ở https://vectornguyen.github.io/GymMate/
export default defineConfig({
  base: "/GymMate/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.png", "apple-touch-icon.png"],
      workbox: {
        // tải sẵn toàn bộ ảnh bài tập để dùng được khi phòng gym mất sóng
        globPatterns: ["**/*.{js,css,html,woff2,png,webp,svg}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        name: "GymMate — Tập gym dễ hiểu",
        short_name: "GymMate",
        description: "Lịch tập, thư viện bài tập theo nhóm cơ và nhật ký tạ cho người mới tập gym.",
        lang: "vi",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#141414",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/firebase") || id.includes("node_modules/@firebase")) return "firebase";
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "react";
        },
      },
    },
  },
  test: {
    include: ["tests/*.test.ts"],
  },
});

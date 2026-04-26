import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/app-one/",
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      "/api": "http://localhost:7071",
      "/.auth": "http://localhost:4280",
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});

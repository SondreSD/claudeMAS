import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/app-two/",
  plugins: [react()],
  server: {
    port: 5175,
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

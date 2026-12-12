/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * One source tree, three separate web apps. PORTAL picks which one is served or built:
 *   student (default)  the public website and the student portal   port 5173, dist/
 *   mentor             the mentor portal                           port 5174, dist-mentor/
 *   admin              the admin portal                            port 5175, dist-admin/
 * "@portal/..." points at that app's folder only, so the student app contains no mentor or admin
 * screens, menus or addresses.
 */
const ports = { student: 5173, mentor: 5174, admin: 5175 };
const portal = (process.env.PORTAL ?? "student") as keyof typeof ports;
if (!(portal in ports)) throw new Error(`PORTAL must be one of: ${Object.keys(ports).join(", ")}`);

/** The mentor and admin apps get a plain page head that search engines are told to ignore. */
const privatePage: Plugin = {
  name: "private-portal-page",
  transformIndexHtml: (html) =>
    portal === "student"
      ? html
      : html
          .replace(/<meta name="description"[^>]*>/, '<meta name="robots" content="noindex, nofollow" />')
          .replace(/<title>.*<\/title>/, "<title>Microcosm</title>")
          .replace(/if\(\/\^.*?test\(location\.pathname\)\)/, ""),
};

export default defineConfig({
  plugins: [react(), tailwindcss(), privatePage],
  resolve: {
    alias: {
      "@portal": fileURLToPath(new URL(`./src/portals/${portal}`, import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  cacheDir: `node_modules/.vite-${portal}`,
  // The app calls the API at /api/v1 on its own address (as on Vercel, where vercel.json routes /api/* to
  // the FastAPI service). Locally, /api is forwarded to the API; API_ORIGIN overrides where it runs.
  server: { port: ports[portal], strictPort: true, host: "127.0.0.1", proxy: { "/api": process.env.API_ORIGIN ?? "http://127.0.0.1:8000" } },
  preview: { port: ports[portal] - 1000, strictPort: true, host: "127.0.0.1", proxy: { "/api": process.env.API_ORIGIN ?? "http://127.0.0.1:8000" } },
  build: {
    outDir: portal === "student" ? "dist" : `dist-${portal}`,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("motion")) return "motion";
            if (id.includes("react-router") || id.includes("react-dom") || id.includes("/react/")) return "react";
            if (id.includes("zod") || id.includes("react-hook-form") || id.includes("@hookform")) return "forms";
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
  },
});

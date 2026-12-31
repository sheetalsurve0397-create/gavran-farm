// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin, PluginOption } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Offline support: Workbox service worker generated into the client output only.
// Registration happens solely in src/lib/pwa.ts (guarded against dev/preview).
const pwaPlugins = (VitePWA({
  outDir: "dist/client",
  filename: "sw.js",
  registerType: "autoUpdate",
  injectRegister: null,
  manifest: false,
  includeAssets: [
    "favicon.png",
    "logo-mark.png",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "icon-maskable-512.png",
    "manifest.webmanifest",
    "manifest.json",
  ],
  devOptions: { enabled: false },
  workbox: {
    navigateFallback: null,
    cleanupOutdatedCaches: true,
    globPatterns: ["**/*.{js,css,png,webp,svg,ico,webmanifest,woff2}"],
    runtimeCaching: [
      {
        urlPattern: ({ request, url }) => request.mode === "navigate" && !url.pathname.startsWith("/~oauth"),
        handler: "NetworkFirst",
        options: { cacheName: "gavranfarm-pages", networkTimeoutSeconds: 4 },
      },
      {
        // Banner and other CDN-hosted media (immutable URLs)
        urlPattern: ({ url }) => url.pathname.startsWith("/__l5e/assets-v1/"),
        handler: "CacheFirst",
        options: { cacheName: "gavranfarm-media" },
      },
      {
        urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com",
        handler: "StaleWhileRevalidate",
        options: { cacheName: "gavranfarm-fonts" },
      },
    ],
  },
}) as Plugin[]).map((p) => ({
  ...p,
  // Generate the worker once, from the browser build only
  applyToEnvironment: (env: { name: string }) => env.name === "client",
})) as PluginOption[];

const copySwToVercelPlugin: Plugin = {
  name: "copy-sw-to-vercel-static",
  apply: "build",
  closeBundle() {
    const clientDir = resolve(process.cwd(), "dist/client");
    if (!existsSync(clientDir)) return;
    const targets = [
      resolve(process.cwd(), ".vercel/output/static"),
      resolve(process.cwd(), ".output/public"),
    ].filter((dir) => existsSync(dir));
    if (targets.length === 0) return;
    for (const file of readdirSync(clientDir)) {
      if (file === "sw.js" || /^workbox-.*\.js$/.test(file)) {
        const src = resolve(clientDir, file);
        for (const target of targets) {
          copyFileSync(src, resolve(target, file));
        }
      }
    }
  },
};

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    preset: process.env["VERCEL"] ? "vercel" : "node-server",
  },
  vite: {
    resolve: {
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-router",
        "@tanstack/react-query",
      ],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-router",
        "@tanstack/react-query",
        "@radix-ui/react-accordion",
        "@radix-ui/react-alert-dialog",
        "@radix-ui/react-dialog",
        "@radix-ui/react-slot",
        "@supabase/supabase-js",
        "@lovable.dev/cloud-auth-js",
        "class-variance-authority",
        "clsx",
        "jspdf",
        "lucide-react",
        "recharts",
        "sonner",
        "tailwind-merge",
        "zod",
      ],
    },
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
    },
  },
  plugins: [...pwaPlugins, copySwToVercelPlugin],
});

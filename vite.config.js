import { defineConfig } from "vite";
import { guides } from "./src/guides.js";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const projectRoot = dirname(fileURLToPath(import.meta.url));

function routeGuides(dev) {
  return (req, res, next) => {
    const [path] = req.url.split("?");
    const slug = path.replace(/^\/|\/(?:index\.html)?$/g, "");
    if (!Object.hasOwn(guides, slug)) return next();
    const canonical = "/" + slug + "/";
    if (path !== canonical) {
      res.writeHead(308, { Location: canonical + req.url.slice(path.length) });
      return res.end();
    }
    if (dev) req.url = "/guide.html";
    next();
  };
}

export default defineConfig({
  root: projectRoot,
  plugins: [
    react(),
    {
      name: "guide-routes",
      configureServer(server) {
        server.middlewares.use(routeGuides(true));
      },
      configurePreviewServer(server) {
        server.middlewares.use(routeGuides(false));
      },
    },
  ],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: resolve(projectRoot, "react-build"),
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      input: {
        main: resolve(projectRoot, "index.html"),
        guide: resolve(projectRoot, "guide.html"),
        vinted: resolve(projectRoot, "foto-prodotti-vinted/index.html"),
        depop: resolve(projectRoot, "foto-prodotti-depop/index.html"),
        about: resolve(projectRoot, "cos-e-resella/index.html"),
      },
    },
  },
});

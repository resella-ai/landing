import { guides } from "../src/guides.js";
import { guideHead } from "./guide-head.mjs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = resolve(projectRoot, "react-build");
const manifestPath = resolve(outputRoot, ".vite/manifest.json");
const routes = [
  ...Object.keys(guides).map(slug => ({ pathname: "/" + slug + "/", file: slug + "/index.html", slug })),
  { pathname: "/", file: "index.html" },
  { pathname: "/foto-prodotti-vinted/", file: "foto-prodotti-vinted/index.html" },
  { pathname: "/foto-prodotti-depop/", file: "foto-prodotti-depop/index.html" },
  { pathname: "/cos-e-resella/", file: "cos-e-resella/index.html" },
];

const originalWindow = globalThis.window;
globalThis.window = { location: { pathname: "/", search: "" } };

const server = await createServer({
  configFile: resolve(projectRoot, "vite.config.js"),
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const builtAssetBySource = new Map(
    Object.entries(manifest)
      .filter(([, entry]) => entry.file && /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(entry.file))
      .map(([key, entry]) => [`/${key.replace(/^\//, "")}`, `/${entry.file}`])
  );

  const { default: App } = await server.ssrLoadModule("/src/App.jsx");

  const { default: Guide } = await server.ssrLoadModule("/src/Guide.jsx");
  const { galleryResults } = await server.ssrLoadModule("/src/gallery.js");
  const templatePath = resolve(outputRoot, "guide.html");
  const template = await readFile(templatePath, "utf8");

  const sitemapPath = resolve(outputRoot, "sitemap.xml");
  let sitemap = (await readFile(sitemapPath, "utf8")).replace(
    "<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" '
  );
  for (const route of routes) {
    globalThis.window.location.pathname = route.pathname;
    const outputPath = resolve(outputRoot, route.file);
    let html;
    if (route.slug) {
      const guide = guides[route.slug];
      const photo = guide.media || galleryResults.find(photo => photo.id === guide.item);
      const image = guide.media ? photo.src : builtAssetBySource.get(photo.src);
      if (!image) throw new Error("Missing social image for " + route.slug);
      // Only include the public images shown in this guide, using final asset URLs.
      const images = [photo.original, photo.src]
        .filter(path => guide.feature !== "scanner" || path === photo.src)
        .map(path => guide.media ? path : builtAssetBySource.get(path));
      if (images.some(path => !path)) throw new Error("Missing guide image for " + route.slug);
      const loc = "<loc>https://getresella.it" + route.pathname + "</loc>";
      sitemap = sitemap.replace(loc, loc + images.map(path =>
        "<image:image><image:loc>https://getresella.it" + path + "</image:loc></image:image>"
      ).join(""));
      await mkdir(dirname(outputPath), { recursive: true });
      html = template.replace("</head>", guideHead(route.pathname, guide, image, photo.alt) + "</head>");
    } else {
      html = await readFile(outputPath, "utf8");
    }
    let markup = renderToString(React.createElement(route.slug ? Guide : App));

    // SSR asset imports resolve to source URLs (for example /src/assets/photo.jpg).
    // Rewrite them to the fingerprinted files emitted by the production Vite build.
    for (const [sourceUrl, builtUrl] of builtAssetBySource) {
      markup = markup.split(sourceUrl).join(builtUrl);
    }
    if (/\bsrc=["']\/src\/assets\//.test(markup)) {
      throw new Error(`Unresolved source asset URL in prerendered route: ${route.pathname}`);
    }
    const root = '<div id="root"></div>';

    if (!html.includes(root)) {
      throw new Error(`Could not find the React root in ${route.file}`);
    }

    await writeFile(outputPath, html.replace(root, `<div id="root">${markup}</div>`));
    console.log(`Prerendered ${route.pathname}`);
  }
  await writeFile(sitemapPath, sitemap);
  await unlink(templatePath);
} finally {
  await server.close();
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
}

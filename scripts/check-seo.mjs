import { readFileSync, existsSync } from "node:fs";

import { guides } from "../src/guides.js";

const canonicalHost = "https://getresella.it";
const pages = [
  ...Object.entries(guides).map(([slug, guide]) => ({ file: slug + "/index.html", path: "/" + slug + "/", guide })),
  { file: "index.html", path: "/" },
  { file: "foto-prodotti-vinted/index.html", path: "/foto-prodotti-vinted/" },
  { file: "foto-prodotti-depop/index.html", path: "/foto-prodotti-depop/" },
  { file: "cos-e-resella/index.html", path: "/cos-e-resella/" },
];

const read = (file) => {
  if (!existsSync(file)) throw new Error(`Missing required file: ${file}`);
  return readFileSync(file, "utf8");
};

const errors = [];
const titles = new Set();
const descriptions = new Set();
const instagram = "https://www.instagram.com/getresella.it/";
const home = read("react-build/index.html");
for (const page of pages) {
  const html = read("react-build/" + page.file);
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/i)?.[1];
  if (titles.has(title)) errors.push(page.file + ": duplicate title");
  if (descriptions.has(description)) errors.push(page.file + ": duplicate meta description");
  titles.add(title);
  descriptions.add(description);
  if (!html.includes('href="' + instagram + '"') || html.includes("instagram.com/resella.ai/")) {
    errors.push(page.file + ": incorrect Instagram profile");
  }
  const expectedUrl = `${canonicalHost}${page.path}`;
  const canonical = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];
  const ogUrl = html.match(/<meta\s+property=["']og:url["']\s+content=["']([^"']+)["']/i)?.[1];

  if (canonical !== expectedUrl) errors.push(`${page.file}: canonical should be ${expectedUrl}`);
  if (ogUrl !== expectedUrl) errors.push(`${page.file}: og:url should be ${expectedUrl}`);
  if (html.includes("www.getresella.it")) errors.push(`${page.file}: contains the non-canonical www host`);
  if (!/<title>[^<]+<\/title>/i.test(html)) errors.push(`${page.file}: missing title`);
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html)) {
    errors.push(`${page.file}: missing meta description`);
  }

  if ((html.match(/<h1\b/gi) || []).length !== 1) errors.push(page.file + ": expected one h1");
  if (/name="robots"[^>]+(?:noindex|nofollow)/i.test(html)) errors.push(page.file + ": blocked by robots meta");
  if (page.guide) {
    const { guide } = page;
    if (!html.includes("<title>" + guide.title + "</title>")) errors.push(page.file + ": title mismatch");
    if (!html.includes(guide.description)) errors.push(page.file + ": description mismatch");
    if (!html.includes(guide.headline[0]) || !html.includes(guide.caption) || !html.includes(guide.faq[0][0])) {
      errors.push(page.file + ": guide is missing prerendered content");
    }
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    if (!["/assets/", "/guide/"].some(folder => image?.startsWith(canonicalHost + folder)) || !existsSync("react-build" + image.slice(canonicalHost.length))) {
      errors.push(page.file + ": social image missing");
    }
    if (!/<div class="pitch-actions"><a class="action" href="https:\/\/resella\.meeda\.it"/.test(html)) {
      errors.push(page.file + ": primary action must open Resella");
    }
    if (guide.feature === "copy" && (/<input\b/i.test(html) || !html.includes("Copia descrizione"))) {
      errors.push(page.file + ": show the Resella listing generator instead of a manual form");
    }
    if (!home.includes('href="' + page.path + '"')) errors.push(page.file + ": missing homepage link");
    if (!html.includes('"@type":"BreadcrumbList"') || !html.includes('"url":"' + expectedUrl + '"')) {
      errors.push(page.file + ": structured data incomplete");
    }
    for (const slug of guide.related) {
      if (!Object.hasOwn(guides, slug) || !html.includes('href="/' + slug + '/"')) {
        errors.push(page.file + ": invalid related guide " + slug);
      }
    }
    for (const [, path] of html.matchAll(/(?:src|poster)="(\/(?:assets|guide)\/[^"]+)"/g)) {
      if (!existsSync("react-build" + path)) errors.push(page.file + ": missing " + path);
    }
  }

  const jsonLdBlocks = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  for (const [, rawJson] of jsonLdBlocks) {
    try {
      const structuredData = JSON.parse(rawJson);
      const graph = Array.isArray(structuredData["@graph"]) ? structuredData["@graph"] : [structuredData];
      if (graph.some((item) => item["@type"] === "FAQPage")) {
        errors.push(`${page.file}: FAQPage structured data must only be used when matching FAQs are visible on the page`);
      }
      if (rawJson.includes("www.getresella.it")) errors.push(`${page.file}: structured data contains the non-canonical www host`);
    } catch {
      errors.push(`${page.file}: invalid JSON-LD`);
    }
  }
}

const robots = read("react-build/robots.txt");
if (!/User-agent: \*\s+Allow: \//i.test(robots) || /Disallow:\s*\/\s*$/im.test(robots)) {
  errors.push("Check public crawler access for Googlebot and OAI-SearchBot");
}
if (!robots.includes(`Sitemap: ${canonicalHost}/sitemap.xml`)) {
  errors.push("public/robots.txt: sitemap must use the canonical host");
}
if (robots.includes("www.getresella.it")) errors.push("public/robots.txt: contains the non-canonical www host");

const sitemap = read("react-build/sitemap.xml");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const expectedSitemapUrls = pages.map(({ path }) => `${canonicalHost}${path}`);
for (const [, url] of sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
  if (!url.startsWith(canonicalHost + "/") || !existsSync("react-build" + url.slice(canonicalHost.length))) {
    errors.push("Invalid sitemap image " + url);
  }
}
for (const page of pages.filter(page => page.guide)) {
  const block = sitemap.split("<loc>" + canonicalHost + page.path + "</loc>")[1]?.split("</url>")[0];
  if (!block?.includes("<image:loc>")) errors.push(page.file + ": missing sitemap image");
}
if (new Set(sitemapUrls).size !== sitemapUrls.length) errors.push("Duplicate URL in sitemap");
for (const url of expectedSitemapUrls) {
  if (!sitemapUrls.includes(url)) errors.push(`public/sitemap.xml: missing ${url}`);
}
for (const url of sitemapUrls) {
  if (!url.startsWith(canonicalHost + "/")) errors.push(`public/sitemap.xml: unexpected host in ${url}`);
}
if (sitemap.includes("www.getresella.it")) errors.push("public/sitemap.xml: contains the non-canonical www host");

if (errors.length) {
  for (const error of errors) console.error(`SEO check failed: ${error}`);
  process.exit(1);
}

console.log("SEO checks passed on " + pages.length + " pages: static HTML, canonical URLs, Open Graph URLs, JSON-LD, robots.txt and sitemap are consistent.");

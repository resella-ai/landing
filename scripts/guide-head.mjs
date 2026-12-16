const origin = "https://getresella.it";
const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function guideHead(path, guide, photoPath, alt) {
  const url = origin + path;
  const image = origin + photoPath;
  const article = ["fold", "list", "rules", "table"].includes(guide.feature);
  const title = escape(guide.title);
  const description = escape(guide.description);
  const publisher = {
    "@type": "Organization", "@id": origin + "/#organization",
    name: "Resella", url: origin + "/", sameAs: ["https://www.instagram.com/getresella.it/"],
  };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": article ? "Article" : "WebPage",
        "@id": url + (article ? "#article" : "#webpage"),
        name: guide.title, headline: guide.headline.join(" "),
        description: guide.description, url, image, inLanguage: "it-IT",
        publisher,
        ...(article ? {
          author: { "@id": publisher["@id"] },
          mainEntityOfPage: url,
          datePublished: "2026-12-16",
        } : { about: { "@id": origin + "/#software" } }),
        isPartOf: { "@id": origin + "/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Resella", item: origin + "/" },
          { "@type": "ListItem", position: 2, name: guide.category, item: url },
        ],
      },
    ],
  };
  return `
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="${article ? "article" : "website"}" />
    <meta property="og:locale" content="it_IT" />
    <meta property="og:site_name" content="Resella" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${escape(alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
  `;
}

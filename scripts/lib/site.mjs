/*
 * Where the site is published. Links that must be absolute (the picture
 * shown when a page is shared) are built from it; check-site.mjs makes sure
 * every page uses this address, so moving to a new domain means changing it
 * here, rebuilding, and replacing it in the hand-written pages.
 */
export const SITE = "https://numtax.netlify.app";

export const SHARE_IMAGE = {
  path: "og-image.png",
  width: 1200,
  height: 630,
  alt: "Numtax: the properties of every integer"
};

export function shareTags({ title, description }) {
  const escape = (value) => String(value)
    .replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Numtax">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:image" content="${SITE}/${SHARE_IMAGE.path}">`,
    `<meta property="og:image:width" content="${SHARE_IMAGE.width}">`,
    `<meta property="og:image:height" content="${SHARE_IMAGE.height}">`,
    `<meta property="og:image:alt" content="${escape(SHARE_IMAGE.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`
  ];
}

/* The pages written by hand that search engines should index, and the
   address each is known by. */
export const TOP_PAGES = [
  ["index.html", ""],
  ["views.html", "views.html"],
  ["sets.html", "sets.html"],
  ["proofs.html", "proofs.html"],
  ["categories.html", "categories.html"],
  ["methods.html", "methods.html"],
  ["about.html", "about.html"],
  ["contribute.html", "contribute.html"],
];

/* sitemap.xml and robots.txt, from the registries (written by
   build-pages.mjs, compared by check-pages.mjs). */
export function siteFiles({ proofs, sets, numbers }) {
  const addresses = [
    ...TOP_PAGES.map(([, where]) => where),
    ...sets.map((set) => `sets/${set.id}/`),
    ...proofs.map((proof) => `proofs/${proof.id}/`),
    "numbers/",
    ...numbers.map((n) => `numbers/${n}/`),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((where) => `  <url><loc>${SITE}/${where}</loc></url>`).join("\n")}
</urlset>
`;
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
  return { "sitemap.xml": sitemap, "robots.txt": robots };
}

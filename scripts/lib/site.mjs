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

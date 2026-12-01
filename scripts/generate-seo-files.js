const fs = require("fs");
const path = require("path");

const appDirectory = path.resolve(__dirname, "..");
const publicDirectory = path.join(appDirectory, "public");
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://iqbal-engineering.vercel.app")
).replace(/\/+$/, "");
const isProduction = process.env.VERCEL_ENV !== "preview";

const staticPages = [
  ["/", "src/pages/index.jsx", "1.0"],
  ["/about", "src/pages/about.jsx", "0.8"],
  ["/services", "src/pages/services.jsx", "0.8"],
  ["/projects", "src/pages/projects.jsx", "0.8"],
  ["/contact", "src/pages/contact.jsx", "0.8"]
];

const markdownPages = (directory, route) =>
  fs
    .readdirSync(path.join(appDirectory, directory))
    .filter((file) => file.endsWith(".md"))
    .map((file) => [
      `${route}/${path.basename(file, ".md")}`,
      path.join(directory, file),
      "0.6"
    ]);

const pages = [
  ...staticPages,
  ...markdownPages("src/data/projects", "/projects"),
  ...markdownPages("src/data/services", "/services")
];

const getLastModified = (sourcePath) =>
  fs.statSync(path.join(appDirectory, sourcePath)).mtime.toISOString();

const escapeXml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sitemap = isProduction ? [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(
    ([route, sourcePath, priority]) =>
      [
        "  <url>",
        `    <loc>${escapeXml(`${siteUrl}${route}`)}</loc>`,
        `    <lastmod>${getLastModified(sourcePath)}</lastmod>`,
        "    <changefreq>monthly</changefreq>",
        `    <priority>${priority}</priority>`,
        "  </url>"
      ].join("\n")
  ),
  "</urlset>",
  ""
].join("\n") : [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
  ""
].join("\n");

const robots = isProduction
  ? `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`
  : "User-agent: *\nDisallow: /\n";

fs.writeFileSync(path.join(publicDirectory, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(publicDirectory, "robots.txt"), robots);

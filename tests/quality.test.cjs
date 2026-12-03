const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { execFileSync } = require("node:child_process");
const { buildWhatsAppUrl, validateContactValues } = require("../src/lib/contact.js");
const {
  createProjectId,
  normalizeProjectInput,
  validateInquiryInput
} = require("../src/lib/project-validation.js");

const root = path.resolve(process.cwd());

test("required public routes exist", () => {
  const routes = [
    "src/pages/index.jsx",
    "src/pages/about.jsx",
    "src/pages/services.jsx",
    "src/pages/projects.jsx",
    "src/pages/contact.jsx",
    "src/pages/admin/index.jsx",
    "src/pages/api/inquiries/index.js",
    "src/pages/api/projects/index.js",
    "src/pages/api/projects/[id].js",
    "src/pages/api/cloudinary/signature.js",
    "src/pages/services/[id].jsx",
    "src/pages/projects/[id].jsx"
  ];

  routes.forEach((route) => {
    assert.ok(fs.existsSync(path.join(root, route)), `${route} should exist`);
  });
});

test("project and service markdown directories contain routes", () => {
  const projectFiles = fs.readdirSync(path.join(root, "src/data/projects"))
    .filter((file) => file.endsWith(".md"));
  const serviceFiles = fs.readdirSync(path.join(root, "src/data/services"))
    .filter((file) => file.endsWith(".md"));

  assert.equal(projectFiles.length, 10);
  assert.equal(serviceFiles.length, 3);
});

test("contact validation rejects empty and malformed values", () => {
  const emptyErrors = validateContactValues({
    name: " ",
    email: "",
    subject: "",
    message: ""
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.message);

  assert.ok(validateContactValues({
    name: "Test",
    email: "invalid",
    subject: "Project",
    message: "Hello"
  }).email);
});

test("WhatsApp URL uses the international number and encoded message", () => {
  const url = buildWhatsAppUrl({
    name: "Test User",
    email: "test@example.com",
    subject: "House project",
    message: "Hello & discuss"
  });

  assert.match(url, /^https:\/\/wa\.me\/923000288366\?text=/);
  assert.match(url, /House%20project|House\\+project/);
  assert.ok(!url.includes(" ")) ;
});

test("inquiry validation accepts complete details and rejects malformed email", () => {
  assert.deepEqual(validateInquiryInput({
    name: "Test User",
    email: "test@example.com",
    subject: "House project",
    message: "Please call me."
  }).values, {
    name: "Test User",
    email: "test@example.com",
    subject: "House project",
    message: "Please call me."
  });
  assert.match(validateInquiryInput({
    name: "Test User",
    email: "invalid",
    subject: "House project",
    message: "Please call me."
  }).error, /valid email/);
});

test("project input requires Cloudinary images for new projects", () => {
  const project = {
    title: "House Project",
    short: "Residential construction.",
    location: "Karachi",
    category: "Residential Construction",
    image: "/images/projects/house.webp"
  };

  assert.equal(createProjectId("House Project"), "house-project");
  assert.ok(normalizeProjectInput(project).error);
  assert.equal(normalizeProjectInput(project, { allowLocalImage: true }).values.image, project.image);
  assert.ok(normalizeProjectInput({
    ...project,
    image: "/images/../private.webp"
  }, { allowLocalImage: true }).error);
});

test("existing local image references resolve to public files", () => {
  const folders = ["src"];
  const imagePattern = /\/images\/[A-Za-z0-9_./-]+\.(?:webp|png|jpe?g|svg)/g;

  function scan(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        scan(fullPath);
      } else if (/\.(js|jsx|json|md)$/.test(entry.name)) {
        const content = fs.readFileSync(fullPath, "utf8");
        for (const match of content.matchAll(imagePattern)) {
          const publicPath = path.join(root, "public", match[0].replace(/^\//, ""));
          assert.ok(fs.existsSync(publicPath), `${match[0]} referenced from ${path.relative(root, fullPath)} should exist`);
        }
      }
    }
  }

  folders.forEach((folder) => scan(path.join(root, folder)));
});

test("production sitemap and robots are generated, while preview robots disallow crawling", () => {
  execFileSync(process.execPath, ["scripts/generate-seo-files.js"], {
    cwd: root,
    env: { ...process.env, VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://example.com" },
    stdio: "ignore"
  });

  const productionRobots = fs.readFileSync(path.join(root, "public/robots.txt"), "utf8");
  const productionSitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
  assert.match(productionRobots, /^User-agent: \*/);
  assert.match(productionRobots, /Allow: \//);
  assert.match(productionSitemap, /https:\/\/example\.com\/projects\/project-01/);

  execFileSync(process.execPath, ["scripts/generate-seo-files.js"], {
    cwd: root,
    env: { ...process.env, VERCEL_ENV: "preview", NEXT_PUBLIC_SITE_URL: "https://preview.example.com" },
    stdio: "ignore"
  });

  const previewRobots = fs.readFileSync(path.join(root, "public/robots.txt"), "utf8");
  const previewSitemap = fs.readFileSync(path.join(root, "public/sitemap.xml"), "utf8");
  assert.equal(previewRobots, "User-agent: *\nDisallow: /\n");
  assert.doesNotMatch(previewSitemap, /<loc>/);

  execFileSync(process.execPath, ["scripts/generate-seo-files.js"], {
    cwd: root,
    env: { ...process.env, VERCEL_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://iqbal-engineering.vercel.app" },
    stdio: "ignore"
  });
});

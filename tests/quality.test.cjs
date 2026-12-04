const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { execFileSync } = require("node:child_process");
const { validateContactValues } = require("../src/lib/contact.js");
const { deleteClosedInquiry } = require("../src/lib/inquiry-deletion.js");
const {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
  hasValidAdminSession,
  isAdminPasswordValid,
  requireAdminKey
} = require("../src/lib/admin-security.js");
const {
  createProjectId,
  normalizeProjectInput,
  validateInquiryInput
} = require("../src/lib/project-validation.js");
const {
  createServiceId,
  normalizeServiceInput
} = require("../src/lib/service-validation.js");
const {
  DEFAULT_INQUIRY_STATUS,
  INQUIRY_STATUSES,
  getInquiryStatusLabel,
  getInquiryStatusCountKey,
  isClosedInquiryStatus,
  isValidInquiryStatus,
  normalizeInquiryStatus,
  summarizeInquiryStatusCounts
} = require("../src/lib/inquiry-status.js");

const root = path.resolve(process.cwd());

test("required public routes exist", () => {
  const routes = [
    "src/pages/index.jsx",
    "src/pages/about.jsx",
    "src/pages/services.jsx",
    "src/pages/projects.jsx",
    "src/pages/contact.jsx",
    "src/pages/admin/index.jsx",
    "src/pages/admin/inquiries.jsx",
    "src/pages/admin/projects.jsx",
    "src/pages/admin/services.jsx",
    "src/components/admin/AdminShell.jsx",
    "src/pages/api/admin/session.js",
    "src/pages/api/inquiries/index.js",
    "src/pages/api/inquiries/summary.js",
    "src/pages/api/inquiries/[id].js",
    "src/pages/api/services/index.js",
    "src/pages/api/services/[id].js",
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

test("the public site uses the supplied logos for brand, favicon, and social preview", () => {
  const appData = JSON.parse(fs.readFileSync(path.join(root, "src/data/app.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "public/favicon/manifest.json"), "utf8"));
  const logoPaths = [
    appData.settings.preloader.image,
    appData.header.logo.image,
    appData.header.brandLogo.image,
    appData.footer.logo.image,
    "/images/brand/wie-mark.png",
    "/images/brand/wie-social-preview.png"
  ];
  const document = fs.readFileSync(path.join(root, "src/pages/_document.js"), "utf8");

  logoPaths.forEach((logoPath) => {
    assert.ok(fs.existsSync(path.join(root, "public", logoPath.slice(1))), `${logoPath} should exist`);
  });
  assert.equal(appData.header.brandLogo.image, "/images/brand/wie-wordmark.png");
  assert.equal(manifest.icons[0].src, "/favicon/android-icon-192x192.png");
  assert.match(fs.readFileSync(path.join(root, "src/components/Seo.jsx"), "utf8"), /wie-social-preview\.png/);
  assert.match(document, /favicon\/favicon\.ico/);
  manifest.icons.forEach((icon) => {
    assert.ok(fs.existsSync(path.join(root, "public", icon.src.slice(1))), `${icon.src} should exist`);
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

test("inquiry statuses accept the supported workflow and default older records to new", () => {
  assert.deepEqual(INQUIRY_STATUSES, ["new", "in_progress", "resolved"]);
  assert.equal(DEFAULT_INQUIRY_STATUS, "new");
  assert.equal(isValidInquiryStatus("in_progress"), true);
  assert.equal(isValidInquiryStatus("deleted"), false);
  assert.equal(normalizeInquiryStatus(undefined), "new");
  assert.equal(getInquiryStatusLabel("in_progress"), "Pending");
  assert.equal(getInquiryStatusLabel("resolved"), "Closed");
  assert.equal(isClosedInquiryStatus("resolved"), true);
  assert.equal(isClosedInquiryStatus("new"), false);
  assert.equal(getInquiryStatusCountKey("in_progress"), "pending");
  assert.deepEqual(summarizeInquiryStatusCounts([
    { _id: "new", count: 2 },
    { _id: "in_progress", count: 3 },
    { _id: "resolved", count: 1 },
    { _id: null, count: 1 }
  ]), { total: 7, new: 3, pending: 3, closed: 1 });
});

test("only closed inquiries can be deleted, including when status changes concurrently", async () => {
  const inquiryId = { value: "inquiry-id" };
  let deleteFilter;
  const openCollection = {
    findOne: async () => ({ status: "in_progress" }),
    deleteOne: async () => {
      assert.fail("Open inquiries must not be deleted.");
    }
  };
  const openResult = await deleteClosedInquiry(openCollection, inquiryId);
  assert.equal(openResult.statusCode, 409);

  const closedCollection = {
    findOne: async () => ({ status: "resolved" }),
    deleteOne: async (filter) => {
      deleteFilter = filter;
      return { deletedCount: 1 };
    }
  };
  const closedResult = await deleteClosedInquiry(closedCollection, inquiryId);
  assert.equal(closedResult.statusCode, 200);
  assert.equal(deleteFilter._id, inquiryId);
  assert.equal(deleteFilter.status, "resolved");

  let lookupCount = 0;
  const changingCollection = {
    findOne: async () => ({ status: ++lookupCount === 1 ? "resolved" : "new" }),
    deleteOne: async () => ({ deletedCount: 0 })
  };
  const changedResult = await deleteClosedInquiry(changingCollection, inquiryId);
  assert.equal(changedResult.statusCode, 409);
});

test("service validation supports editable content and rejects unsafe local image paths", () => {
  const service = {
    title: "Structural Engineering",
    short: "Structural design and project coordination.",
    image: "/images/services/service-1.svg",
    description: "Additional service details."
  };
  assert.equal(createServiceId(service.title), "structural-engineering");
  assert.deepEqual(normalizeServiceInput(service).values, service);
  assert.match(normalizeServiceInput({
    ...service,
    image: "/images/../private.svg"
  }).error, /image path is invalid/);
});

test("admin login validates the shared secret and expires signed sessions", () => {
  const secret = "test-admin-session-secret-24";
  const now = 1764780000;
  const token = createAdminSessionToken(secret, now);
  const request = {
    headers: {
      cookie: `other=value; ${ADMIN_SESSION_COOKIE}=${token}`
    }
  };

  assert.equal(isAdminPasswordValid(secret, secret), true);
  assert.equal(isAdminPasswordValid("incorrect", secret), false);
  assert.equal(createAdminSessionToken("too-short", now), null);
  assert.equal(hasValidAdminSession(request, secret, now + 1), true);
  assert.equal(hasValidAdminSession(request, secret, now + ADMIN_SESSION_MAX_AGE + 1), false);
  assert.equal(
    hasValidAdminSession({
      headers: { cookie: `${ADMIN_SESSION_COOKIE}=${token}x` }
    }, secret, now + 1),
    false
  );

  const previousSecret = process.env.ADMIN_DASHBOARD_SECRET;
  process.env.ADMIN_DASHBOARD_SECRET = secret;
  try {
    const activeToken = createAdminSessionToken(secret);
    const activeRequest = {
      headers: {
        cookie: `${ADMIN_SESSION_COOKIE}=${activeToken}`
      }
    };
    const response = {
      statusCode: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json() {
        return this;
      }
    };
    assert.equal(requireAdminKey(activeRequest, response), true);

    const unauthenticatedResponse = {
      statusCode: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json() {
        return this;
      }
    };
    assert.equal(requireAdminKey({ headers: {} }, unauthenticatedResponse), false);
    assert.equal(unauthenticatedResponse.statusCode, 401);
  } finally {
    if (previousSecret === undefined) {
      delete process.env.ADMIN_DASHBOARD_SECRET;
    } else {
      process.env.ADMIN_DASHBOARD_SECRET = previousSecret;
    }
  }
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

test("project validation accepts a Cloudinary image gallery and selects its first image as cover", () => {
  const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME;
  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  const project = {
    title: "Gallery Project",
    short: "Residential construction.",
    location: "Karachi",
    category: "Residential Construction",
    image: "https://res.cloudinary.com/test-cloud/image/upload/v123/iqbal-engineering/projects/old.jpg",
    imagePublicId: "iqbal-engineering/projects/old",
    images: [
      {
        url: "https://res.cloudinary.com/test-cloud/image/upload/v123/iqbal-engineering/projects/cover.jpg",
        publicId: "iqbal-engineering/projects/cover",
        alt: "Project exterior"
      },
      {
        url: "https://res.cloudinary.com/test-cloud/image/upload/v123/iqbal-engineering/projects/interior.jpg",
        publicId: "iqbal-engineering/projects/interior"
      }
    ]
  };

  try {
    const result = normalizeProjectInput(project);
    assert.equal(result.error, undefined);
    assert.equal(result.values.images.length, 2);
    assert.equal(result.values.image, project.images[0].url);
    assert.equal(result.values.imagePublicId, project.images[0].publicId);
    assert.equal(result.values.images[0].alt, "Project exterior");
  } finally {
    if (previousCloudName === undefined) {
      delete process.env.CLOUDINARY_CLOUD_NAME;
    } else {
      process.env.CLOUDINARY_CLOUD_NAME = previousCloudName;
    }
  }
});

test("project validation rejects galleries over 20 and invalid Cloudinary image references", () => {
  const previousCloudName = process.env.CLOUDINARY_CLOUD_NAME;
  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  const baseProject = {
    title: "Gallery Project",
    short: "Residential construction.",
    location: "Karachi",
    category: "Residential Construction"
  };
  const image = {
    url: "https://res.cloudinary.com/test-cloud/image/upload/v123/iqbal-engineering/projects/cover.jpg",
    publicId: "iqbal-engineering/projects/cover"
  };

  try {
    assert.match(normalizeProjectInput({
      ...baseProject,
      images: Array.from({ length: 21 }, (_, index) => ({
        ...image,
        url: `https://res.cloudinary.com/test-cloud/image/upload/v123/iqbal-engineering/projects/image-${index}.jpg`,
        publicId: `iqbal-engineering/projects/image-${index}`
      }))
    }).error, /at most 20/);
    assert.match(normalizeProjectInput({
      ...baseProject,
      image: image.url,
      imagePublicId: image.publicId,
      images: [{ ...image, url: "https://other.example/image.jpg" }]
    }).error, /valid Cloudinary image/);
  } finally {
    if (previousCloudName === undefined) {
      delete process.env.CLOUDINARY_CLOUD_NAME;
    } else {
      process.env.CLOUDINARY_CLOUD_NAME = previousCloudName;
    }
  }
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

const PROJECT_IMAGE_FOLDER = "iqbal-engineering/projects";

function createProjectId(title) {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function validateCloudinaryImage(url, publicId) {
  if (
    typeof url !== "string" ||
    typeof publicId !== "string" ||
    !/^iqbal-engineering\/projects\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(publicId)
  ) {
    return false;
  }

  let imageUrl;
  let pathname;
  try {
    imageUrl = new URL(url);
    pathname = decodeURIComponent(imageUrl.pathname);
  } catch {
    return false;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPrefix = cloudName
    ? `/${cloudName}/image/upload/`
    : "";

  return Boolean(
    cloudName &&
    imageUrl.protocol === "https:" &&
    imageUrl.hostname === "res.cloudinary.com" &&
    pathname.startsWith(uploadPrefix) &&
    new RegExp(`/${publicId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\.[A-Za-z0-9]+)?$`).test(pathname)
  );
}

function normalizeProjectInput(input, { allowLocalImage = false } = {}) {
  const fields = ["title", "short", "location", "category"];
  const values = {};

  for (const field of fields) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      return { error: `${field} is required.` };
    }
    values[field] = input[field].trim();
  }

  const limits = { title: 120, short: 240, location: 120, category: 100 };
  for (const [field, limit] of Object.entries(limits)) {
    if (values[field].length > limit) {
      return { error: `${field} is too long.` };
    }
  }

  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 5000) {
    return { error: "description is too long." };
  }

  if (input.images !== undefined && !Array.isArray(input.images)) {
    return { error: "images must be an array." };
  }
  if (input.images?.length > 20) {
    return { error: "A project can have at most 20 images." };
  }

  const images = [];
  const publicIds = new Set();
  for (const image of input.images || []) {
    if (!image || typeof image !== "object" || Array.isArray(image)) {
      return { error: "Each project image must be an object." };
    }

    const url = typeof image.url === "string" ? image.url.trim() : "";
    const publicId = typeof image.publicId === "string" ? image.publicId.trim() : "";
    const alt = typeof image.alt === "string" ? image.alt.trim() : "";
    if (!url || url.length > 2048 || !validateCloudinaryImage(url, publicId)) {
      return { error: "Each project image must be a valid Cloudinary image in the project image folder." };
    }
    if (alt.length > 300) {
      return { error: "Project image alt text is too long." };
    }
    if (publicIds.has(publicId)) {
      return { error: "Project images must not contain duplicates." };
    }
    publicIds.add(publicId);
    images.push({ url, publicId, ...(alt ? { alt } : {}) });
  }

  let image = images[0]?.url || (typeof input.image === "string" ? input.image.trim() : "");
  let imagePublicId = images[0]?.publicId || (
    typeof input.imagePublicId === "string" ? input.imagePublicId.trim() : ""
  );

  if (!image || image.length > 2048) {
    return { error: "image is required." };
  }

  if (image.startsWith("/images/")) {
    if (!allowLocalImage || image.includes("..") || imagePublicId) {
      return { error: "The project image path is invalid." };
    }
  } else if (!validateCloudinaryImage(image, imagePublicId)) {
    if (imagePublicId && !imagePublicId.startsWith(`${PROJECT_IMAGE_FOLDER}/`)) {
      return { error: "The image must be uploaded to the project image folder." };
    }
    if (!imagePublicId) {
      return { error: "Upload the project image to Cloudinary before saving." };
    }
    return { error: "The project image URL is invalid." };
  }

  return {
    values: {
      ...values,
      image,
      images,
      description,
      imagePublicId
    }
  };
}

function validateInquiryInput(input) {
  if (!input || typeof input !== "object") {
    return { error: "Inquiry details are required." };
  }

  const limits = { name: 120, email: 254, subject: 160, message: 5000 };
  const values = {};
  for (const [field, limit] of Object.entries(limits)) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      return { error: `${field} is required.` };
    }

    values[field] = input[field].trim();
    if (values[field].length > limit) {
      return { error: `${field} is too long.` };
    }
  }

  if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)) {
    return { error: "A valid email address is required." };
  }

  return { values };
}

module.exports = {
  PROJECT_IMAGE_FOLDER,
  createProjectId,
  normalizeProjectInput,
  validateInquiryInput
};

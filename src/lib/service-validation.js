const { createProjectId } = require("./project-validation.js");

function createServiceId(title) {
  return createProjectId(title);
}

function normalizeServiceInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Service details are required." };
  }

  const fields = ["title", "short", "image"];
  const limits = { title: 120, short: 240, image: 2048 };
  const values = {};

  for (const field of fields) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      return { error: `${field} is required.` };
    }
    values[field] = input[field].trim();
    if (values[field].length > limits[field]) {
      return { error: `${field} is too long.` };
    }
  }

  if (values.image.startsWith("/images/")) {
    if (values.image.includes("..") || !/^\/images\/[A-Za-z0-9_./-]+\.(?:svg|webp|png|jpe?g)$/i.test(values.image)) {
      return { error: "The service image path is invalid." };
    }
  } else {
    let imageUrl;
    try {
      imageUrl = new URL(values.image);
    } catch {
      return { error: "The service image URL is invalid." };
    }

    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== "res.cloudinary.com" ||
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !imageUrl.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`)
    ) {
      return { error: "Use a local image path or an image uploaded to this Cloudinary account." };
    }
  }

  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 5000) {
    return { error: "description is too long." };
  }

  return { values: { ...values, description } };
}

module.exports = {
  createServiceId,
  normalizeServiceInput
};

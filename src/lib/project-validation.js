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

function normalizeProjectInput(input, { allowLocalImage = false } = {}) {
  const fields = ["title", "short", "location", "category", "image"];
  const values = {};

  for (const field of fields) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      return { error: `${field} is required.` };
    }
    values[field] = input[field].trim();
  }

  const limits = { title: 120, short: 240, location: 120, category: 100, image: 2048 };
  for (const [field, limit] of Object.entries(limits)) {
    if (values[field].length > limit) {
      return { error: `${field} is too long.` };
    }
  }

  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length > 5000) {
    return { error: "description is too long." };
  }

  const imagePublicId = typeof input.imagePublicId === "string"
    ? input.imagePublicId.trim()
    : "";

  if (imagePublicId && !imagePublicId.startsWith(`${PROJECT_IMAGE_FOLDER}/`)) {
    return { error: "The image must be uploaded to the project image folder." };
  }

  if (values.image.startsWith("/images/")) {
    if (!allowLocalImage || values.image.includes("..") || imagePublicId) {
      return { error: "The project image path is invalid." };
    }
  } else {
    let imageUrl;
    try {
      imageUrl = new URL(values.image);
    } catch {
      return { error: "The project image URL is invalid." };
    }

    if (
      imageUrl.protocol !== "https:" ||
      imageUrl.hostname !== "res.cloudinary.com" ||
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !imageUrl.pathname.startsWith(`/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`) ||
      !imagePublicId
    ) {
      return { error: "Upload the project image to Cloudinary before saving." };
    }
  }

  return {
    values: {
      ...values,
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

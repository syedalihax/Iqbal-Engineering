import { createHash, randomUUID } from "crypto";

const PROJECT_IMAGE_FOLDER = "iqbal-engineering/projects";

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured.");
  }

  return { cloudName, apiKey, apiSecret };
}

function createSignature(params, apiSecret) {
  const serializedParams = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${serializedParams}${apiSecret}`)
    .digest("hex");
}

export function createProjectUploadSignature() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${PROJECT_IMAGE_FOLDER}/${randomUUID()}`;
  const params = {
    allowed_formats: "jpg,png,webp",
    folder: PROJECT_IMAGE_FOLDER,
    public_id: publicId,
    timestamp
  };

  return {
    cloudName,
    apiKey,
    allowedFormats: params.allowed_formats,
    folder: PROJECT_IMAGE_FOLDER,
    publicId,
    timestamp,
    signature: createSignature(params, apiSecret)
  };
}

export async function deleteCloudinaryProjectImage(publicId) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();

  if (!publicId.startsWith(`${PROJECT_IMAGE_FOLDER}/`)) {
    throw new Error("The image is outside the project image folder.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createSignature({ public_id: publicId, timestamp }, apiSecret);
  const body = new URLSearchParams({
    api_key: apiKey,
    public_id: publicId,
    signature,
    timestamp: String(timestamp)
  });
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: "POST",
    body
  });
  const result = await response.json();

  if (!response.ok || (result.result !== "ok" && result.result !== "not found")) {
    throw new Error(result.error?.message || "Cloudinary could not delete the project image.");
  }
}

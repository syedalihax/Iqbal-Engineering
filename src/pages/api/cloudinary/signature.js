const { requireAdminKey } = require("@library/admin-security");
import { createProjectUploadSignature } from "@library/cloudinary";

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  try {
    return res.status(200).json(createProjectUploadSignature());
  } catch (error) {
    if (error.message === "Cloudinary is not configured.") {
      return res.status(503).json({ error: "Project image storage is not configured." });
    }
    console.error("Could not sign project image upload:", error);
    return res.status(500).json({ error: "Could not prepare the image upload." });
  }
}

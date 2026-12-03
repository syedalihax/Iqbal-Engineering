import { getDatabase } from "@library/mongodb";
import { deleteCloudinaryProjectImage } from "@library/cloudinary";
const { requireAdminKey } = require("@library/admin-security");
import { getProjectsData } from "@library/projects";
const { normalizeProjectInput } = require("@library/project-validation");

const PROJECT_IMAGE_FOLDER = "iqbal-engineering/projects";

function getProjectImagePublicIds(project) {
  const publicIds = new Set();
  const images = Array.isArray(project?.images) ? project.images : [];

  images.forEach((image) => {
    if (
      typeof image?.publicId === "string" &&
      image.publicId.startsWith(`${PROJECT_IMAGE_FOLDER}/`)
    ) {
      publicIds.add(image.publicId);
    }
  });

  if (
    typeof project?.imagePublicId === "string" &&
    project.imagePublicId.startsWith(`${PROJECT_IMAGE_FOLDER}/`)
  ) {
    publicIds.add(project.imagePublicId);
  }

  return Array.from(publicIds);
}

async function deleteProjectImages(publicIds) {
  const failures = [];
  for (const publicId of publicIds) {
    try {
      await deleteCloudinaryProjectImage(publicId);
    } catch (error) {
      console.error(`Could not delete Cloudinary project image ${publicId}:`, error);
      failures.push(publicId);
    }
  }
  return failures;
}

export default async function handler(req, res) {
  const { id } = req.query;
  if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    return res.status(400).json({ error: "Project ID is invalid." });
  }

  if (req.method !== "PUT" && req.method !== "DELETE") {
    res.setHeader("Allow", "PUT, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  let db;
  try {
    db = await getDatabase();
  } catch (error) {
    console.error("Could not connect to MongoDB for project update:", error);
    return res.status(503).json({ error: "Project storage is unavailable." });
  }

  const projects = db.collection("projects");
  let current;
  try {
    current = await projects.findOne({ _id: id });
  } catch (error) {
    console.error("Could not load project before update:", error);
    return res.status(503).json({ error: "Project storage is unavailable." });
  }
  let projectExists;
  try {
    projectExists = (await getProjectsData()).some((project) => project.id === id);
  } catch (error) {
    console.error("Could not verify project before update:", error);
    return res.status(503).json({ error: "Project storage is unavailable." });
  }

  if (!projectExists) {
    return res.status(404).json({ error: "Project was not found." });
  }

  if (req.method === "DELETE") {
    if (current?.deleted) {
      return res.status(404).json({ error: "Project was not found." });
    }

    try {
      await projects.updateOne(
        { _id: id },
        {
          $set: { deleted: true, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      );
    } catch (error) {
      console.error("Could not delete project:", error);
      return res.status(503).json({ error: "Could not delete the project." });
    }

    const failedDeletions = await deleteProjectImages(getProjectImagePublicIds(current));
    if (failedDeletions.length) {
      return res.status(502).json({
        deleted: true,
        error: "Project was removed, but one or more Cloudinary images could not be deleted."
      });
    }

    return res.status(200).json({ deleted: true });
  }

  const validation = normalizeProjectInput(req.body || {}, { allowLocalImage: true });
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const now = new Date();
    await projects.updateOne(
      { _id: id },
      {
        $set: {
          ...validation.values,
          deleted: false,
          updatedAt: now
        },
        $setOnInsert: { createdAt: now }
      },
      { upsert: true }
    );
  } catch (error) {
    console.error("Could not update project:", error);
    return res.status(503).json({ error: "Could not update the project." });
  }

  const retainedPublicIds = new Set(getProjectImagePublicIds(validation.values));
  const removedPublicIds = getProjectImagePublicIds(current)
    .filter((publicId) => !retainedPublicIds.has(publicId));
  const failedDeletions = await deleteProjectImages(removedPublicIds);
  if (failedDeletions.length) {
    return res.status(502).json({
      saved: true,
      error: "Project was saved, but one or more removed Cloudinary images could not be deleted."
    });
  }

  return res.status(200).json({ id, ...validation.values });
}

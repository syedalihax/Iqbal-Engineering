import { getDatabase } from "@library/mongodb";
import { deleteCloudinaryProjectImage } from "@library/cloudinary";
const { requireAdminKey } = require("@library/admin-security");
import { getProjectsData } from "@library/projects";
const { normalizeProjectInput } = require("@library/project-validation");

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

    if (current?.imagePublicId) {
      try {
        await deleteCloudinaryProjectImage(current.imagePublicId);
      } catch (error) {
        console.error("Project was deleted but its Cloudinary image remains:", error);
        return res.status(502).json({
          deleted: true,
          error: "Project was removed, but its Cloudinary image could not be deleted."
        });
      }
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

  if (
    current?.imagePublicId &&
    current.imagePublicId !== validation.values.imagePublicId
  ) {
    try {
      await deleteCloudinaryProjectImage(current.imagePublicId);
    } catch (error) {
      console.error("Project was updated but its previous Cloudinary image remains:", error);
      return res.status(502).json({
        saved: true,
        error: "Project was saved, but its previous Cloudinary image could not be deleted."
      });
    }
  }

  return res.status(200).json({ id, ...validation.values });
}

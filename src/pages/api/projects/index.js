import { getDatabase } from "@library/mongodb";
import { getProjectsData } from "@library/projects";
const { requireAdminKey } = require("@library/admin-security");
const { createProjectId, normalizeProjectInput } = require("@library/project-validation");

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      return res.status(200).json(await getProjectsData());
    } catch (error) {
      console.error("Could not load projects:", error);
      return res.status(503).json({ error: "Could not load projects." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  const validation = normalizeProjectInput(req.body || {});
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const id = createProjectId(validation.values.title);
  if (!id) {
    return res.status(400).json({ error: "Project title must include letters or numbers." });
  }

  try {
    const existingProjects = await getProjectsData();
    if (existingProjects.some((project) => project.id === id)) {
      return res.status(409).json({ error: "A project with this title already exists." });
    }

    const db = await getDatabase();
    const now = new Date();
    const project = {
      ...validation.values,
      createdAt: now,
      updatedAt: now,
      deleted: false
    };
    await db.collection("projects").insertOne({ _id: id, ...project });

    return res.status(201).json({ id, ...validation.values });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A project with this title already exists." });
    }
    console.error("Could not create project:", error);
    return res.status(503).json({ error: "Could not create the project." });
  }
}

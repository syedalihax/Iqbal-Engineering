import { getDatabase } from "@library/mongodb";
import { getServicesData } from "@library/services";
const { requireAdminKey } = require("@library/admin-security");
const { createServiceId, normalizeServiceInput } = require("@library/service-validation");

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      return res.status(200).json(await getServicesData());
    } catch (error) {
      console.error("Could not load services:", error);
      return res.status(503).json({ error: "Could not load services." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  const validation = normalizeServiceInput(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  const id = createServiceId(validation.values.title);
  if (!id) {
    return res.status(400).json({ error: "Service title must include letters or numbers." });
  }

  try {
    const services = await getServicesData();
    if (services.some((service) => service.id === id)) {
      return res.status(409).json({ error: "A service with this title already exists." });
    }

    const db = await getDatabase();
    const now = new Date();
    await db.collection("services").updateOne(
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

    return res.status(201).json({ id, ...validation.values });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A service with this title already exists." });
    }
    console.error("Could not create service:", error);
    return res.status(503).json({ error: "Could not create the service." });
  }
}

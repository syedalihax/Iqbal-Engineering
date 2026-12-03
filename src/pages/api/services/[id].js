import { getDatabase } from "@library/mongodb";
import { getServicesData } from "@library/services";
const { requireAdminKey } = require("@library/admin-security");
const { normalizeServiceInput } = require("@library/service-validation");

export default async function handler(req, res) {
  const { id } = req.query;
  if (typeof id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    return res.status(400).json({ error: "Service ID is invalid." });
  }

  if (req.method !== "PUT" && req.method !== "DELETE") {
    res.setHeader("Allow", "PUT, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  let serviceExists;
  try {
    serviceExists = (await getServicesData()).some((service) => service.id === id);
  } catch (error) {
    console.error("Could not load services before update:", error);
    return res.status(503).json({ error: "Service storage is unavailable." });
  }

  if (!serviceExists) {
    return res.status(404).json({ error: "Service was not found." });
  }

  let db;
  try {
    db = await getDatabase();
  } catch (error) {
    console.error("Could not connect to MongoDB for service update:", error);
    return res.status(503).json({ error: "Service storage is unavailable." });
  }

  const services = db.collection("services");
  if (req.method === "DELETE") {
    try {
      const now = new Date();
      await services.updateOne(
        { _id: id },
        {
          $set: { deleted: true, updatedAt: now },
          $setOnInsert: { createdAt: now }
        },
        { upsert: true }
      );
      return res.status(200).json({ deleted: true });
    } catch (error) {
      console.error("Could not delete service:", error);
      return res.status(503).json({ error: "Could not delete the service." });
    }
  }

  const validation = normalizeServiceInput(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const now = new Date();
    await services.updateOne(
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
    return res.status(200).json({ id, ...validation.values });
  } catch (error) {
    console.error("Could not update service:", error);
    return res.status(503).json({ error: "Could not update the service." });
  }
}

import { ObjectId } from "mongodb";
import { getDatabase } from "@library/mongodb";
const { requireAdminKey } = require("@library/admin-security");
const { deleteClosedInquiry } = require("@library/inquiry-deletion");
const { isValidInquiryStatus } = require("@library/inquiry-status");

export default async function handler(req, res) {
  if (req.method !== "PATCH" && req.method !== "DELETE") {
    res.setHeader("Allow", "PATCH, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  const { id } = req.query;
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id)) {
    return res.status(400).json({ error: "Inquiry ID is invalid." });
  }

  const inquiryId = new ObjectId(id);

  if (req.method === "DELETE") {
    try {
      const inquiries = (await getDatabase()).collection("inquiries");
      const deletion = await deleteClosedInquiry(inquiries, inquiryId);
      return res.status(deletion.statusCode).json(deletion.body);
    } catch (error) {
      console.error("Could not delete inquiry:", error);
      return res.status(503).json({ error: "Could not delete the inquiry." });
    }
  }

  const status = req.body?.status;
  if (!isValidInquiryStatus(status)) {
    return res.status(400).json({ error: "Choose a valid inquiry status." });
  }

  try {
    const inquiries = (await getDatabase()).collection("inquiries");
    const result = await inquiries.updateOne(
      { _id: inquiryId },
      { $set: { status } }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ error: "Inquiry was not found." });
    }

    return res.status(200).json({ id, status });
  } catch (error) {
    console.error("Could not update inquiry status:", error);
    return res.status(503).json({ error: "Could not update inquiry status." });
  }
}

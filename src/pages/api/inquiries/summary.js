import { getDatabase } from "@library/mongodb";
const { requireAdminKey } = require("@library/admin-security");
const { summarizeInquiryStatusCounts } = require("@library/inquiry-status");

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!requireAdminKey(req, res)) {
    return;
  }

  try {
    const groups = await (await getDatabase()).collection("inquiries")
      .aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
      .toArray();
    return res.status(200).json(summarizeInquiryStatusCounts(groups));
  } catch (error) {
    console.error("Could not load inquiry summary:", error);
    return res.status(503).json({ error: "Could not load inquiry summary." });
  }
}

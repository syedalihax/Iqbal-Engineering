import { getDatabase } from "@library/mongodb";
const { requireAdminKey } = require("@library/admin-security");
const { validateInquiryInput } = require("@library/project-validation");
const {
  DEFAULT_INQUIRY_STATUS,
  normalizeInquiryStatus
} = require("@library/inquiry-status");

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "16kb"
    }
  }
};

export default async function handler(req, res) {
  if (req.method === "POST") {
    const validation = validateInquiryInput(req.body);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const db = await getDatabase();
      const inquiry = {
        ...validation.values,
        createdAt: new Date(),
        status: DEFAULT_INQUIRY_STATUS
      };
      const result = await db.collection("inquiries").insertOne(inquiry);
      return res.status(201).json({ id: result.insertedId.toString() });
    } catch (error) {
      console.error("Could not save contact inquiry:", error);
      return res.status(503).json({ error: "Could not save the inquiry." });
    }
  }

  if (req.method === "GET") {
    if (!requireAdminKey(req, res)) {
      return;
    }

    try {
      const db = await getDatabase();
      const inquiries = await db.collection("inquiries")
        .find({}, { projection: { name: 1, email: 1, subject: 1, message: 1, status: 1, createdAt: 1 } })
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();

      return res.status(200).json(inquiries.map((inquiry) => ({
        id: inquiry._id.toString(),
        name: inquiry.name,
        email: inquiry.email,
        subject: inquiry.subject,
        message: inquiry.message,
        status: normalizeInquiryStatus(inquiry.status),
        createdAt: inquiry.createdAt.toISOString()
      })));
    } catch (error) {
      console.error("Could not load contact inquiries:", error);
      return res.status(503).json({ error: "Could not load inquiries." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed." });
}

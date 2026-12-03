const {
  createAdminSessionToken,
  hasValidAdminSession,
  isAdminConfigured,
  isAdminPasswordValid,
  serializeAdminSessionCookie,
  serializeExpiredAdminSessionCookie
} = require("@library/admin-security");

const ADMIN_CONFIGURATION_ERROR =
  "Admin login is not configured. Set ADMIN_DASHBOARD_SECRET to a private value of at least 24 characters, then restart the server.";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "8kb"
    }
  }
};

export default function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");

  if (req.method === "GET") {
    if (!isAdminConfigured()) {
      return res.status(503).json({ error: ADMIN_CONFIGURATION_ERROR });
    }

    return res.status(200).json({ authenticated: hasValidAdminSession(req) });
  }

  if (req.method === "POST") {
    if (!isAdminConfigured()) {
      return res.status(503).json({ error: ADMIN_CONFIGURATION_ERROR });
    }

    const password = req.body?.password;
    if (typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Enter the admin password." });
    }

    if (!isAdminPasswordValid(password)) {
      return res.status(401).json({ error: "The admin password is incorrect." });
    }

    const token = createAdminSessionToken();
    res.setHeader(
      "Set-Cookie",
      serializeAdminSessionCookie(token, process.env.NODE_ENV === "production")
    );
    return res.status(200).json({ authenticated: true });
  }

  if (req.method === "DELETE") {
    res.setHeader(
      "Set-Cookie",
      serializeExpiredAdminSessionCookie(process.env.NODE_ENV === "production")
    );
    return res.status(200).json({ authenticated: false });
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).json({ error: "Method not allowed." });
}

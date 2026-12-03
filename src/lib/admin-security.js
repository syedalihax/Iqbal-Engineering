import { timingSafeEqual } from "crypto";

export function requireAdminKey(req, res) {
  const expectedKey = process.env.ADMIN_DASHBOARD_SECRET;

  if (!expectedKey || expectedKey.length < 24) {
    res.status(503).json({ error: "Admin write access is not configured." });
    return false;
  }

  const authorization = req.headers.authorization || "";
  const suppliedKey = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  const expectedBytes = Buffer.from(expectedKey);
  const suppliedBytes = Buffer.from(suppliedKey);

  if (
    expectedBytes.length !== suppliedBytes.length ||
    !timingSafeEqual(expectedBytes, suppliedBytes)
  ) {
    res.status(401).json({ error: "The admin key is invalid." });
    return false;
  }

  return true;
}

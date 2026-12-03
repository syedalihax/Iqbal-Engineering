const { createHmac, randomBytes, timingSafeEqual } = require("crypto");

const ADMIN_SESSION_COOKIE = "iqbal_admin_session";
const ADMIN_SESSION_MAX_AGE = 12 * 60 * 60;
const MIN_ADMIN_SECRET_LENGTH = 24;

function isAdminConfigured(secret = process.env.ADMIN_DASHBOARD_SECRET) {
  return typeof secret === "string" && secret.length >= MIN_ADMIN_SECRET_LENGTH;
}

function isAdminPasswordValid(supplied, expected = process.env.ADMIN_DASHBOARD_SECRET) {
  if (!isAdminConfigured(expected) || typeof supplied !== "string") {
    return false;
  }

  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  return expectedBytes.length === suppliedBytes.length
    && timingSafeEqual(expectedBytes, suppliedBytes);
}

function createAdminSessionToken(
  secret = process.env.ADMIN_DASHBOARD_SECRET,
  nowSeconds = Math.floor(Date.now() / 1000)
) {
  if (!isAdminConfigured(secret)) {
    return null;
  }

  const expiresAt = nowSeconds + ADMIN_SESSION_MAX_AGE;
  const nonce = randomBytes(16).toString("base64url");
  const payload = `${expiresAt}.${nonce}`;
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function hasValidAdminSession(
  req,
  secret = process.env.ADMIN_DASHBOARD_SECRET,
  nowSeconds = Math.floor(Date.now() / 1000)
) {
  if (!isAdminConfigured(secret)) {
    return false;
  }

  const cookieHeader = req?.headers?.cookie || "";
  const cookie = cookieHeader.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${ADMIN_SESSION_COOKIE}=`));

  if (!cookie) {
    return false;
  }

  const token = cookie.slice(ADMIN_SESSION_COOKIE.length + 1);
  const parts = token.split(".");
  if (parts.length !== 3 || !/^\d+$/.test(parts[0])) {
    return false;
  }

  const expiresAt = Number(parts[0]);
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= nowSeconds ||
    expiresAt > nowSeconds + ADMIN_SESSION_MAX_AGE + 60 ||
    !/^[A-Za-z0-9_-]{22}$/.test(parts[1]) ||
    !/^[A-Za-z0-9_-]{43}$/.test(parts[2])
  ) {
    return false;
  }

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSignature = createHmac("sha256", secret)
    .update(payload)
    .digest();
  const suppliedSignature = Buffer.from(parts[2], "base64url");

  return suppliedSignature.length === expectedSignature.length
    && timingSafeEqual(expectedSignature, suppliedSignature);
}

function serializeAdminSessionCookie(token, secure = process.env.NODE_ENV === "production") {
  const secureAttribute = secure ? "; Secure" : "";
  return `${ADMIN_SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${ADMIN_SESSION_MAX_AGE}${secureAttribute}`;
}

function serializeExpiredAdminSessionCookie(secure = process.env.NODE_ENV === "production") {
  const secureAttribute = secure ? "; Secure" : "";
  return `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT${secureAttribute}`;
}

function requireAdminKey(req, res) {
  const expectedKey = process.env.ADMIN_DASHBOARD_SECRET;

  if (!isAdminConfigured(expectedKey)) {
    res.status(503).json({ error: "Admin write access is not configured." });
    return false;
  }

  const authorization = typeof req.headers.authorization === "string"
    ? req.headers.authorization
    : "";
  const suppliedKey = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (
    !isAdminPasswordValid(suppliedKey, expectedKey) &&
    !hasValidAdminSession(req, expectedKey)
  ) {
    res.status(401).json({ error: "The admin session is invalid or expired." });
    return false;
  }

  return true;
}

module.exports = {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
  hasValidAdminSession,
  isAdminConfigured,
  isAdminPasswordValid,
  requireAdminKey,
  serializeAdminSessionCookie,
  serializeExpiredAdminSessionCookie
};

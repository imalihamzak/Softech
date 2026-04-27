const crypto = require("crypto");

const { error } = require("../utils/api-response");

const PUBLIC_ACCESS_HEADER = "x-site-access-key";

function valuesMatch(expected, received) {
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(received, "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

function publicAccessMiddleware(req, res, next) {
  const nodeEnv = process.env.NODE_ENV || "development";

  // Keep the public access key requirement for deployed environments,
  // but let local development hit public routes without extra setup.
  if (nodeEnv !== "production") {
    return next();
  }

  const expectedKey = process.env.PUBLIC_SITE_ACCESS_KEY || "";

  if (!expectedKey) {
    return error(res, "Public site access key is not configured", 500);
  }

  const receivedKey = req.header(PUBLIC_ACCESS_HEADER);

  if (!receivedKey || !valuesMatch(expectedKey, receivedKey)) {
    return error(res, "Invalid site access key", 403);
  }

  next();
}

module.exports = { publicAccessMiddleware, PUBLIC_ACCESS_HEADER };

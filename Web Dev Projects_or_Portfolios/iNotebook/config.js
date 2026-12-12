const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error("JWT_SECRET must be configured before starting iNotebook");
}

module.exports = { jwtSecret };

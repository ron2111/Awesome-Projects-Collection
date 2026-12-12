const { csrfSync } = require("csrf-sync");

module.exports = csrfSync({
  getTokenFromRequest: (req) => req.body?._csrf,
});

const express = require("express");
const router = express.Router();
const { csrfSynchronisedProtection } = require("../middleware/csrf");
const { rateLimit } = require("express-rate-limit");
const limitLogin = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });
const authController = require("../controllers/auth");
const homeController = require("../controllers/home");
const postsController = require("../controllers/posts");
const { ensureAuth, ensureGuest } = require("../middleware/auth");

//Main Routes - simplified for now
router.get("/", homeController.getIndex);
router.get("/profile", ensureAuth, postsController.getProfile);
router.get("/feed", ensureAuth, postsController.getFeed);
router.get("/login", authController.getLogin);
router.post("/login", limitLogin, csrfSynchronisedProtection, authController.postLogin);
router.post("/logout", ensureAuth, csrfSynchronisedProtection, authController.logout);
router.get("/signup", authController.getSignup);
router.post("/signup", limitLogin, csrfSynchronisedProtection, authController.postSignup);

module.exports = router;

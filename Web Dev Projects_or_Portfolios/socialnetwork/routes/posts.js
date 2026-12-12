const express = require("express");
const router = express.Router();
const multer = require("multer");
const { csrfSynchronisedProtection } = require("../middleware/csrf");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 3 },
});
const postsController = require("../controllers/posts");
const { ensureAuth } = require("../middleware/auth");

//Post Routes - simplified for now
router.get("/:id", ensureAuth, postsController.getPost);

router.post("/createPost", ensureAuth, upload.single("file"), csrfSynchronisedProtection, postsController.createPost);

router.put("/likePost/:id", ensureAuth, csrfSynchronisedProtection, postsController.likePost);

router.delete("/deletePost/:id", ensureAuth, csrfSynchronisedProtection, postsController.deletePost);

module.exports = router;

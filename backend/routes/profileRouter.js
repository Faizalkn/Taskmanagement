const express = require("express");
const validate = require("../middleware/validateToken");
const { uploadProfileImage } = require("../middleware/profileImageUpload");
const { getProfile, updateProfile } = require("../controller/profileController");

const router = express.Router();

router.use(validate);
router.get("/", getProfile);
router.patch("/", uploadProfileImage, updateProfile);

module.exports = router;

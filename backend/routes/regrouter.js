const express = require("express");
const router = express.Router();
const { loginpostdata, Logout, Refresh } = require("../controller/login");
const { registerPostdata } = require("../controller/Register");
const validate = require("../middleware/validateToken.js");

router.route("/reg").post(registerPostdata);
router.route("/login").post(loginpostdata);
router.post("/logout", validate, Logout);
router.route("/refresh").post(Refresh);

module.exports = router;

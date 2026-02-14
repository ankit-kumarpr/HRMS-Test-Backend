const express = require("express");
const router = express.Router();
const {
    registerSuperAdmin,
    registerAdmin,
    login,
    refreshToken,
} = require("../controller/authController");
const apiLimiter = require("../middleware/rateLimiter");

router.post("/register-superadmin", apiLimiter, registerSuperAdmin);
router.post("/register-admin", apiLimiter, registerAdmin);
router.post("/login", apiLimiter, login);
router.post("/refresh-token", refreshToken);

module.exports = router;
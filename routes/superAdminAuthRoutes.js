const express = require("express");
const router = express.Router();
const authSuperAdminController = require("../controllers/authSuperAdminController");


// Routes publiques
router.post("/register", authSuperAdminController.registerSuperAdmin);
router.post("/login", authSuperAdminController.loginSuperAdmin);

// 🔹 Mot de passe oublié - SUPER ADMIN
const authController = require("../controllers/authController");
router.post("/forgot-password", authController.forgotPasswordSuperAdmin);
router.post("/reset-password", authController.resetPasswordSuperAdmin);

module.exports = router;

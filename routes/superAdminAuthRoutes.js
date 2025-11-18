const express = require("express");
const router = express.Router();
const authSuperAdminController = require("../controllers/authSuperAdminController");


// Routes publiques
router.post("/register", authSuperAdminController.registerSuperAdmin);
router.post("/login", authSuperAdminController.loginSuperAdmin);

module.exports = router;

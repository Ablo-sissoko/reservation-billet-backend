const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../config/multerConfig');

// 🔹 Authentification
router.post('/register', userController.register);
router.post('/login', userController.login);

// 🔹 Profil utilisateur
router.get('/profile', authMiddleware, userController.getProfile);
router.put(
  '/profile',
  authMiddleware,
  upload.users.single('image_profile'), // ✅ Multer gère ici
  userController.updateProfile
);

// 🔹 Gestion admin
router.get('/', authMiddleware, userController.getAllUsers);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/:id', authMiddleware, userController.updateUserByAdmin);
router.delete('/:id', authMiddleware, userController.deleteUser);

module.exports = router;

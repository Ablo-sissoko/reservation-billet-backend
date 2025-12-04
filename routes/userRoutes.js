const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../config/multerConfig');
const { registerValidators, loginValidators, updateProfileValidators, changePasswordValidators } = require('../validators/userValidators');

// 🔹 Authentification CLIENT
router.post('/register', registerValidators, userController.register);
router.post('/login', loginValidators, userController.login);

// 🔹 Mot de passe oublié - CLIENT
const authController = require('../controllers/authController');
router.post('/forgot-password', authController.forgotPasswordClient);
router.post('/reset-password', authController.resetPasswordClient);

// 🔹 Profil utilisateur
router.get('/profile', authMiddleware, userController.getProfile);
router.put(
  '/profile',
  authMiddleware,
  updateProfileValidators,
  upload.users.single('image_profile'), // ✅ Multer gère ici
  userController.updateProfile
);
router.put('/change-password', authMiddleware, changePasswordValidators, userController.changePassword);

// 🔹 Gestion admin
router.get('/', authMiddleware, userController.getAllUsers);
router.get('/:id', authMiddleware, userController.getUserById);
router.put('/:id', authMiddleware, userController.updateUserByAdmin);
router.delete('/:id', authMiddleware, userController.deleteUser);

module.exports = router;

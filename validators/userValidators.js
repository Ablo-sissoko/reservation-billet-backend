const { body, validationResult } = require('express-validator');

/**
 * Middleware pour gérer les erreurs de validation
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  next();
};

/**
 * Validators pour l'inscription
 */
const registerValidators = [
  body('nom')
    .trim()
    .notEmpty().withMessage('Le nom est obligatoire')
    .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-]+$/).withMessage('Le nom ne doit contenir que des lettres'),
  
  body('prenom')
    .trim()
    .notEmpty().withMessage('Le prénom est obligatoire')
    .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-]+$/).withMessage('Le prénom ne doit contenir que des lettres'),
  
  body('telephone')
    .trim()
    .notEmpty().withMessage('Le téléphone est obligatoire')
    .matches(/^\d{8}$/).withMessage('Le téléphone doit contenir exactement 8 chiffres'),
  
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Format email invalide')
    .normalizeEmail(),
  
  body('mot_de_passe')
    .notEmpty().withMessage('Le mot de passe est obligatoire')
    .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre')
    .optional({ nullable: true }),
  
  handleValidationErrors,
];

/**
 * Validators pour la connexion
 */
const loginValidators = [
  body('telephone')
    .trim()
    .notEmpty().withMessage('Le téléphone est obligatoire')
    .matches(/^\d{8}$/).withMessage('Le téléphone doit contenir exactement 8 chiffres'),
  
  body('mot_de_passe')
    .notEmpty().withMessage('Le mot de passe est obligatoire'),
  
  handleValidationErrors,
];

/**
 * Validators pour la mise à jour du profil
 */
const updateProfileValidators = [
  body('nom')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-]+$/).withMessage('Le nom ne doit contenir que des lettres'),
  
  body('prenom')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s-]+$/).withMessage('Le prénom ne doit contenir que des lettres'),
  
  body('telephone')
    .optional()
    .trim()
    .matches(/^\d{8}$/).withMessage('Le téléphone doit contenir exactement 8 chiffres'),
  
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Format email invalide')
    .normalizeEmail(),
  
  body('adresse')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('L\'adresse ne doit pas dépasser 200 caractères'),
  
  body('profession')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('La profession ne doit pas dépasser 100 caractères'),
  
  handleValidationErrors,
];

/**
 * Validators pour le changement de mot de passe
 */
const changePasswordValidators = [
  body('currentPassword')
    .notEmpty().withMessage('Le mot de passe actuel est obligatoire'),
  
  body('newPassword')
    .notEmpty().withMessage('Le nouveau mot de passe est obligatoire')
    .isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Le nouveau mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'),
  
  body('confirmPassword')
    .notEmpty().withMessage('La confirmation du mot de passe est obligatoire')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Les mots de passe ne correspondent pas');
      }
      return true;
    }),
  
  handleValidationErrors,
];

module.exports = {
  registerValidators,
  loginValidators,
  updateProfileValidators,
  changePasswordValidators,
  handleValidationErrors,
};


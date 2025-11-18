// config/multerConfig.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ Créer les dossiers s'ils n'existent pas
const createUploadDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Dossier créé: ${dirPath}`);
  }
};

// Dossiers d'upload
const UPLOAD_PATHS = {
  compagnies: path.join(__dirname, "../uploads/compagnies"),
  postes: path.join(__dirname, "../uploads/postes"),
  users: path.join(__dirname, "../uploads/users"),
  buses: path.join(__dirname, "../uploads/buses")
};

// Créer tous les dossiers au démarrage
Object.values(UPLOAD_PATHS).forEach(createUploadDir);

// ⚙️ Configuration de stockage
const createStorage = (folder) => multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_PATHS[folder]);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${folder}-${uniqueSuffix}${ext}`);
  }
});

// Filtre de fichiers
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Seules les images sont autorisées (JPEG, PNG, JPG)"), false);
  }
};

// Configurations Multer pour chaque type
const uploadConfig = {
  compagnies: multer({
    storage: createStorage("compagnies"),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter
  }),
  
  postes: multer({
    storage: createStorage("postes"),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
  }),
  
  users: multer({
    storage: createStorage("users"),
    limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
    fileFilter
  }),
  
  buses: multer({
    storage: createStorage("buses"),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
  })
};

module.exports = uploadConfig;
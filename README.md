# 🚌 Backend - Système de Réservation de Billets

Backend Node.js/Express pour une application de réservation de billets de transport au Mali.

## 📋 Fonctionnalités

- ✅ Authentification multi-niveaux (Client, Compagnie, Super Admin)
- ✅ Gestion des compagnies de transport
- ✅ Gestion des trajets et réservations
- ✅ Système de paiement et e-billets
- ✅ Gestion des avis et interactions
- ✅ Dashboard pour compagnies et super admin
- ✅ Système de mot de passe oublié
- ✅ Upload d'images (logos, profils, bus)
- ✅ Cron job pour expiration automatique des billets

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos configurations

# Créer la base de données
mysql -u root -p
CREATE DATABASE bus_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Exécuter les migrations
npx sequelize-cli db:migrate --env production

# Exécuter les seeders (optionnel)
npx sequelize-cli db:seed:all --env production

# Démarrer le serveur
npm start
# ou en développement
npm run dev
```

## 🔐 Système d'Authentification

Le système gère 3 types d'utilisateurs :

### 👤 CLIENT
- **Routes:** `/api/users/*`
- **Login:** `POST /api/users/login` (telephone + mot_de_passe)
- **Register:** `POST /api/users/register`
- **Mot de passe oublié:** `POST /api/users/forgot-password` et `/reset-password`

### 🏢 ADMIN COMPAGNIE
- **Routes:** `/api/compagnies/*`
- **Login:** `POST /api/compagnies/login` (telephone + password)
- **Register:** `POST /api/compagnies` (création de compagnie)
- **Mot de passe oublié:** `POST /api/compagnies/forgot-password` et `/reset-password`

### 👑 SUPER ADMIN
- **Routes:** `/api/superadmin/auth/*`
- **Login:** `POST /api/superadmin/auth/login` (email + mot_de_passe)
- **Register:** `POST /api/superadmin/auth/register`
- **Mot de passe oublié:** `POST /api/superadmin/auth/forgot-password` et `/reset-password`

📖 **Documentation complète:** Voir [GUIDE_AUTHENTIFICATION.md](./GUIDE_AUTHENTIFICATION.md)

## 📁 Structure du Projet

```
backend/
├── config/           # Configuration (database, multer)
├── controllers/      # Contrôleurs métier
├── middlewares/      # Middlewares (auth, roles, errors)
├── models/           # Modèles Sequelize
├── routes/           # Routes API
├── migrations/       # Migrations base de données
├── seeders/          # Seeders pour données initiales
├── validators/       # Validateurs express-validator
├── cron/             # Jobs cron (expiration billets)
├── scripts/          # Scripts utilitaires
└── uploads/          # Fichiers uploadés (images)
```

## 🔧 Configuration

### Variables d'environnement (.env)

```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Base de données
DB_HOST=localhost
DB_USER=bus_user
DB_PASS=votre_mot_de_passe
DB_NAME_PROD=bus_app_prod

# JWT
JWT_SECRET=votre_secret_jwt_tres_long_et_securise_minimum_32_caracteres

# CORS
ALLOWED_ORIGINS=https://votre-domaine.com
```

## 📚 Documentation

- [GUIDE_AUTHENTIFICATION.md](./GUIDE_AUTHENTIFICATION.md) - Guide complet d'authentification
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Guide de déploiement
- [TROUBLESHOOTING_MYSQL.md](./TROUBLESHOOTING_MYSQL.md) - Dépannage MySQL
- [CREER_DONNEES_TEST.md](./CREER_DONNEES_TEST.md) - Créer des données de test

## 🛠️ Scripts Disponibles

```bash
npm start          # Démarrer en production
npm run dev        # Démarrer en développement
npm run migrate:prod  # Exécuter les migrations en production
```

## 🔒 Sécurité

- ✅ Hashage des mots de passe avec bcryptjs
- ✅ JWT pour l'authentification
- ✅ Helmet pour les headers de sécurité
- ✅ Rate limiting
- ✅ Validation des entrées (express-validator)
- ✅ CORS configuré
- ✅ Gestion centralisée des erreurs

## 📝 API Endpoints Principaux

- `/api/users` - Gestion des utilisateurs clients
- `/api/compagnies` - Gestion des compagnies
- `/api/trajets` - Gestion des trajets
- `/api/reservations` - Gestion des réservations
- `/api/ebills` - Gestion des e-billets
- `/api/villes` - Liste des villes
- `/api/postes` - Posts des compagnies
- `/api/avis` - Avis sur les compagnies
- `/api/dashboard` - Dashboard compagnie
- `/api/dashboard/superadmin` - Dashboard super admin

## 🚀 Déploiement

Voir [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) pour les instructions complètes.

### Déploiement rapide avec PM2

```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

## 📞 Support

Pour toute question ou problème, consultez la documentation ou créez une issue.

## 📄 Licence

Ce projet est privé.


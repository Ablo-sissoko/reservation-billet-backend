# 🔐 Guide Complet du Système d'Authentification

## 📋 Vue d'Ensemble

Le système d'authentification gère **3 types d'utilisateurs** distincts :

1. **👤 CLIENT** (Utilisateur simple)
2. **🏢 ADMIN COMPAGNIE** (Administrateur d'une compagnie de transport)
3. **👑 SUPER ADMIN** (Super administrateur système)

---

## 1️⃣ CLIENT (Utilisateur Simple)

### 📍 Routes d'Authentification

**Base URL:** `/api/users`

#### Inscription
```http
POST /api/users/register
Content-Type: application/json

{
  "nom": "Dupont",
  "prenom": "Jean",
  "telephone": "79062190",
  "email": "jean@example.com",  // Optionnel
  "mot_de_passe": "password123"
}
```

**Réponse:**
```json
{
  "message": "Utilisateur créé avec succès",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Connexion
```http
POST /api/users/login
Content-Type: application/json

{
  "telephone": "79062190",
  "mot_de_passe": "password123"
}
```

**Réponse:**
```json
{
  "message": "Connexion réussie",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Mot de Passe Oublié - Demande
```http
POST /api/users/forgot-password
Content-Type: application/json

{
  "telephone": "79062190"
  // OU
  "email": "jean@example.com"
}
```

**Réponse (Dev):**
```json
{
  "message": "Token de réinitialisation généré (DEV)",
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h"
}
```

**Réponse (Production):**
```json
{
  "message": "Si ce compte existe, un email avec les instructions vous sera envoyé."
}
```

#### Mot de Passe Oublié - Réinitialisation
```http
POST /api/users/reset-password
Content-Type: application/json

{
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "nouveauMotDePasse123",
  "telephone": "79062190"  // Optionnel, pour vérification supplémentaire
}
```

**Réponse:**
```json
{
  "message": "Mot de passe réinitialisé avec succès."
}
```

#### Profil Utilisateur (Authentifié)
```http
GET /api/users/profile
Authorization: Bearer <token>
```

---

## 2️⃣ ADMIN COMPAGNIE

### 📍 Routes d'Authentification

**Base URL:** `/api/compagnies`

#### Inscription (Création de Compagnie)
```http
POST /api/compagnies
Content-Type: multipart/form-data

{
  "nom": "Transport Express Mali",
  "adresse": "Bamako, Mali",
  "telephone": "20223456",
  "email": "contact@transport-express.ml",
  "password": "compagnie123",
  "logo_url": <file>  // Optionnel
}
```

**Réponse:**
```json
{
  "message": "Compagnie créée avec succès",
  "compagnie": { ... }
}
```

#### Connexion
```http
POST /api/compagnies/login
Content-Type: application/json

{
  "telephone": "20223456",
  "password": "compagnie123"
}
```

**Réponse:**
```json
{
  "message": "Connexion réussie",
  "compagnie": {
    "id": 1,
    "nom": "Transport Express Mali",
    "telephone": "20223456",
    "email": "contact@transport-express.ml",
    "logo_url": "..."
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**⚠️ Note:** Le token contient `compagnie_id` pour identifier la compagnie.

#### Mot de Passe Oublié - Demande
```http
POST /api/compagnies/forgot-password
Content-Type: application/json

{
  "telephone": "20223456"
  // OU
  "email": "contact@transport-express.ml"
}
```

#### Mot de Passe Oublié - Réinitialisation
```http
POST /api/compagnies/reset-password
Content-Type: application/json

{
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "nouveauMotDePasse123",
  "telephone": "20223456"  // Optionnel
}
```

---

## 3️⃣ SUPER ADMIN

### 📍 Routes d'Authentification

**Base URL:** `/api/superadmin/auth`

#### Inscription (Création du Premier Super Admin)
```http
POST /api/superadmin/auth/register
Content-Type: application/json

{
  "nom": "Admin",
  "prenom": "Super",
  "telephone": "20200000",
  "email": "superadmin@example.com",
  "adresse": "Bamako",
  "profession": "Administrateur",
  "mot_de_passe": "SuperAdmin123!"
}
```

**⚠️ Important:** Un seul super admin peut exister dans le système.

**Réponse:**
```json
{
  "message": "Super administrateur créé avec succès.",
  "user": { ... }
}
```

#### Connexion
```http
POST /api/superadmin/auth/login
Content-Type: application/json

{
  "email": "superadmin@example.com",
  "mot_de_passe": "SuperAdmin123!"
}
```

**Réponse:**
```json
{
  "message": "Connexion réussie.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "nom": "Admin",
    "prenom": "Super",
    "email": "superadmin@example.com",
    "role": "super_admin"
  }
}
```

#### Mot de Passe Oublié - Demande
```http
POST /api/superadmin/auth/forgot-password
Content-Type: application/json

{
  "email": "superadmin@example.com"
}
```

#### Mot de Passe Oublié - Réinitialisation
```http
POST /api/superadmin/auth/reset-password
Content-Type: application/json

{
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "NouveauSuperAdmin123!",
  "email": "superadmin@example.com"  // Optionnel
}
```

---

## 🔒 Protection des Routes

### Middleware d'Authentification

Toutes les routes protégées nécessitent un token JWT dans le header :

```http
Authorization: Bearer <token>
```

### Middleware de Rôle

Utilisez les middlewares de rôle pour restreindre l'accès :

```javascript
const { isClient, isCompagnieAdmin, isSuperAdmin, isAdmin } = require('../middlewares/roleMiddleware');

// Route réservée aux clients
router.get('/mes-reservations', authMiddleware, isClient, controller.getMyReservations);

// Route réservée aux admins compagnie
router.get('/mes-bus', authMiddleware, isCompagnieAdmin, controller.getMyBuses);

// Route réservée aux super admins
router.get('/tous-les-utilisateurs', authMiddleware, isSuperAdmin, controller.getAllUsers);

// Route réservée aux admins (compagnie ou super admin)
router.get('/dashboard', authMiddleware, isAdmin, controller.getDashboard);
```

---

## 📊 Tableau Récapitulatif

| Type | Route Login | Route Register | Route Forgot Password | Route Reset Password | Identifiant |
|------|-------------|----------------|----------------------|---------------------|------------|
| **CLIENT** | `/api/users/login` | `/api/users/register` | `/api/users/forgot-password` | `/api/users/reset-password` | `telephone` |
| **COMPAGNIE** | `/api/compagnies/login` | `/api/compagnies` | `/api/compagnies/forgot-password` | `/api/compagnies/reset-password` | `telephone` |
| **SUPER ADMIN** | `/api/superadmin/auth/login` | `/api/superadmin/auth/register` | `/api/superadmin/auth/forgot-password` | `/api/superadmin/auth/reset-password` | `email` |

---

## 🔑 Structure des Tokens JWT

### Token CLIENT
```json
{
  "id": 1,
  "telephone": "79062190",
  "role": "client"  // Optionnel, par défaut "client"
}
```

### Token COMPAGNIE
```json
{
  "id": 1,
  "telephone": "20223456",
  "compagnie_id": 1
}
```

### Token SUPER ADMIN
```json
{
  "id": 1,
  "role": "super_admin"
}
```

---

## 🛡️ Sécurité

### Mots de Passe
- Minimum 6 caractères pour clients et compagnies
- Minimum 8 caractères pour super admin
- Hashage avec bcrypt (10 rounds)

### Tokens de Réinitialisation
- Validité: 1 heure
- Type spécifique dans le payload pour éviter la confusion
- Vérification supplémentaire avec identifiant (téléphone/email)

### En Production
- ⚠️ **NE PAS** retourner le token de réinitialisation dans la réponse
- Envoyer le token par email/SMS
- Utiliser un service d'email (SendGrid, Mailgun, etc.)

---

## 🧪 Tests

### Créer un Client de Test
```bash
curl -X POST http://46.250.244.59:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test",
    "prenom": "User",
    "telephone": "79062190",
    "email": "test@example.com",
    "mot_de_passe": "password123"
  }'
```

### Se Connecter en tant que Client
```bash
curl -X POST http://46.250.244.59:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "telephone": "79062190",
    "mot_de_passe": "password123"
  }'
```

### Demander la Réinitialisation (Dev)
```bash
curl -X POST http://46.250.244.59:3000/api/users/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "telephone": "79062190"
  }'
```

---

## 📝 Notes Importantes

1. **Séparation claire:** Chaque type d'utilisateur a ses propres routes
2. **Tokens différents:** Les tokens contiennent des informations spécifiques selon le type
3. **Sécurité:** Les tokens de réinitialisation expirent après 1 heure
4. **Production:** En production, implémenter l'envoi d'email/SMS pour les réinitialisations
5. **Un seul Super Admin:** Le système permet un seul super administrateur

---

## 🆘 Dépannage

### Erreur "Token invalide ou expiré"
- Vérifier que le token est bien dans le header `Authorization: Bearer <token>`
- Vérifier que le token n'a pas expiré (7 jours pour login, 1h pour reset)

### Erreur "Accès refusé"
- Vérifier que vous utilisez le bon type de token (client/compagnie/super admin)
- Vérifier que le middleware de rôle correspond à votre type d'utilisateur

### Erreur "Utilisateur non trouvé"
- Vérifier que l'utilisateur existe dans la base de données
- Vérifier que vous utilisez le bon identifiant (telephone pour client/compagnie, email pour super admin)


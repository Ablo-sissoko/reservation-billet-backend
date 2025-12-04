# 🚀 Guide Rapide de Déploiement

## ⚡ Déploiement Rapide sur VPS

### Informations Serveur
- **IP**: 46.250.244.59
- **Type**: Cloud VPS 20 SSD
- **Localisation**: Sydney (Australie)
- **OS**: Linux (Ubuntu)

## 📋 Étapes Rapides

### 1. Connexion au serveur
```bash
ssh root@46.250.244.59
```

### 2. Installation des prérequis
```bash
# Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# MySQL
apt install -y mysql-server

# PM2
npm install -g pm2

# Nginx (optionnel)
apt install -y nginx
```

### 3. Configuration MySQL
```bash
mysql -u root -p
```
```sql
CREATE DATABASE bus_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'VOTRE_MOT_DE_PASSE';
GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Déploiement du code
```bash
# Créer le répertoire
mkdir -p /var/www/transport-backend
cd /var/www/transport-backend

# Transférer le code (depuis votre machine locale)
# scp -r backend/* root@46.250.244.59:/var/www/transport-backend/

# Installer les dépendances
npm install --production
```

### 5. Configuration .env
```bash
# Créer .env
nano .env
```

Contenu minimal :
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DB_HOST=localhost
DB_USER=bus_user
DB_PASS=votre_mot_de_passe
DB_NAME_PROD=bus_app_prod

JWT_SECRET=$(openssl rand -base64 32)

ALLOWED_ORIGINS=https://votre-domaine.com
```

### 6. Migrations et démarrage
```bash
# Migrations
npx sequelize-cli db:migrate --env production

# Créer répertoires
mkdir -p uploads/buses uploads/compagnies uploads/postes uploads/users logs
chmod -R 755 uploads

# Démarrer avec PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 7. Vérification
```bash
# Tester l'API
curl http://localhost:3000/api/villes

# Voir les logs
pm2 logs transport-backend
```

## 📚 Documentation Complète

Voir `DEPLOYMENT_GUIDE.md` pour le guide complet avec toutes les options.

## 🔒 Sécurité

- ✅ Ne jamais commiter `.env`
- ✅ Utiliser des mots de passe forts
- ✅ Configurer le firewall
- ✅ Utiliser HTTPS (Let's Encrypt)


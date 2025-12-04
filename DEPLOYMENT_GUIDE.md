# 🚀 Guide de Déploiement - Backend Transport

## 📋 Prérequis

- Serveur VPS Ubuntu/Debian
- Node.js 18+ installé
- MySQL installé et configuré
- PM2 installé (gestionnaire de processus)
- Nginx installé (reverse proxy - optionnel mais recommandé)
- Accès SSH au serveur

## 🔧 Étape 1 : Préparation du Serveur

### 1.1 Connexion SSH

```bash
ssh root@46.250.244.59
```

### 1.2 Mise à jour du système

```bash
apt update && apt upgrade -y
```

### 1.3 Installation de Node.js

```bash
# Installer Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Vérifier l'installation
node --version
npm --version
```

### 1.4 Installation de MySQL

```bash
apt install -y mysql-server

# Sécuriser MySQL
mysql_secure_installation

# Créer la base de données
mysql -u root -p
```

Dans MySQL :
```sql
CREATE DATABASE bus_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe_fort';
GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 1.5 Installation de PM2

```bash
npm install -g pm2
```

### 1.6 Installation de Nginx (Optionnel mais recommandé)

```bash
apt install -y nginx
```

## 📦 Étape 2 : Déploiement du Code

### 2.1 Créer le répertoire de l'application

```bash
mkdir -p /var/www/transport-backend
cd /var/www/transport-backend
```

### 2.2 Cloner ou transférer le code

**Option A : Via Git (recommandé)**
```bash
git clone https://votre-repo.git .
```

**Option B : Via SCP (depuis votre machine locale)**
```bash
# Depuis votre machine locale
scp -r backend/* root@46.250.244.59:/var/www/transport-backend/
```

### 2.3 Installer les dépendances

```bash
cd /var/www/transport-backend
npm install --production
```

## ⚙️ Étape 3 : Configuration

### 3.1 Créer le fichier .env

```bash
cp .env.example .env
nano .env
```

Remplir avec vos valeurs :
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DB_HOST=localhost
DB_USER=bus_user
DB_PASS=votre_mot_de_passe_mysql
DB_NAME_PROD=bus_app_prod

JWT_SECRET=votre_secret_jwt_tres_long_et_securise_minimum_32_caracteres

ALLOWED_ORIGINS=https://votre-domaine.com,https://api.votre-domaine.com
```

### 3.2 Générer un JWT_SECRET sécurisé

```bash
openssl rand -base64 32
```

Copier le résultat dans `.env` pour `JWT_SECRET`.

### 3.3 Créer le répertoire uploads

```bash
mkdir -p uploads/buses uploads/compagnies uploads/postes uploads/users
chmod -R 755 uploads
```

### 3.4 Créer le répertoire logs

```bash
mkdir -p logs
chmod 755 logs
```

## 🗄️ Étape 4 : Configuration de la Base de Données

### 4.1 Exécuter les migrations

```bash
cd /var/www/transport-backend
npx sequelize-cli db:migrate --env production
```

### 4.2 (Optionnel) Exécuter les seeders

```bash
npx sequelize-cli db:seed:all --env production
```

## 🚀 Étape 5 : Démarrage avec PM2

### 5.1 Démarrer l'application

```bash
pm2 start ecosystem.config.js --env production
```

### 5.2 Vérifier le statut

```bash
pm2 status
pm2 logs transport-backend
```

### 5.3 Sauvegarder la configuration PM2

```bash
pm2 save
pm2 startup
# Suivre les instructions affichées
```

## 🔒 Étape 6 : Configuration Nginx (Reverse Proxy)

### 6.1 Créer la configuration Nginx

```bash
nano /etc/nginx/sites-available/transport-backend
```

Contenu :
```nginx
server {
    listen 80;
    server_name api.votre-domaine.com 46.250.244.59;

    # Redirection HTTPS (si vous avez un certificat SSL)
    # return 301 https://$server_name$request_uri;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Augmenter la taille max des uploads
    client_max_body_size 10M;
}
```

### 6.2 Activer le site

```bash
ln -s /etc/nginx/sites-available/transport-backend /etc/nginx/sites-enabled/
nginx -t  # Tester la configuration
systemctl restart nginx
```

## 🔐 Étape 7 : Configuration du Firewall

### 7.1 Configurer UFW

```bash
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw allow 3000/tcp  # Backend (si accès direct nécessaire)
ufw enable
```

## ✅ Étape 8 : Vérification

### 8.1 Tester l'API

```bash
curl http://localhost:3000/api/villes
```

### 8.2 Vérifier les logs

```bash
pm2 logs transport-backend
tail -f logs/out.log
```

### 8.3 Vérifier le statut PM2

```bash
pm2 status
pm2 monit
```

## 🔄 Commandes Utiles PM2

```bash
# Redémarrer
pm2 restart transport-backend

# Arrêter
pm2 stop transport-backend

# Voir les logs
pm2 logs transport-backend

# Surveiller
pm2 monit

# Recharger (sans downtime)
pm2 reload transport-backend
```

## 📝 Mise à Jour du Code

```bash
cd /var/www/transport-backend

# Si Git
git pull origin main

# Installer nouvelles dépendances
npm install --production

# Exécuter migrations si nécessaire
npx sequelize-cli db:migrate --env production

# Redémarrer
pm2 restart transport-backend
```

## 🐛 Dépannage

### Problème : L'application ne démarre pas

```bash
# Vérifier les logs
pm2 logs transport-backend --err

# Vérifier le fichier .env
cat .env

# Tester manuellement
NODE_ENV=production node server.js
```

### Problème : Erreur de connexion à la base de données

```bash
# Tester la connexion MySQL
mysql -u bus_user -p bus_app_prod

# Vérifier les variables d'environnement
echo $DB_HOST
echo $DB_USER
```

### Problème : Port déjà utilisé

```bash
# Trouver le processus
lsof -i :3000

# Tuer le processus
kill -9 <PID>
```

## 🔒 Sécurité Production

1. ✅ Ne jamais commiter le fichier `.env`
2. ✅ Utiliser des mots de passe forts
3. ✅ Configurer le firewall (UFW)
4. ✅ Utiliser HTTPS avec Let's Encrypt
5. ✅ Limiter les origines CORS
6. ✅ Activer Helmet en production
7. ✅ Configurer le rate limiting
8. ✅ Sauvegarder régulièrement la base de données

## 📞 Support

En cas de problème, vérifier :
- Les logs PM2 : `pm2 logs`
- Les logs Nginx : `tail -f /var/log/nginx/error.log`
- Les logs système : `journalctl -u nginx`


# 🔧 Guide de Dépannage - Connexion MySQL

## 🎯 Problème : Impossible de se connecter à MySQL sur le serveur

## ✅ Diagnostic Étape par Étape

### Étape 1 : Vérifier que MySQL est démarré

Connectez-vous au serveur :
```bash
ssh root@46.250.244.59
```

Vérifiez le statut de MySQL :
```bash
systemctl status mysql
```

**Si MySQL n'est pas démarré :**
```bash
# Démarrer MySQL
systemctl start mysql

# Activer MySQL au démarrage
systemctl enable mysql

# Vérifier à nouveau
systemctl status mysql
```

### Étape 2 : Vérifier que MySQL écoute sur le bon port

```bash
# Vérifier que MySQL écoute sur le port 3306
netstat -tlnp | grep 3306
# ou
ss -tlnp | grep 3306
```

Vous devriez voir quelque chose comme :
```
tcp  0  0  127.0.0.1:3306  0.0.0.0:*  LISTEN  mysql
```

### Étape 3 : Tester la connexion MySQL directement

```bash
# Tester avec l'utilisateur root
mysql -u root -p
```

Si ça fonctionne, MySQL est OK. Si ça ne fonctionne pas, il y a un problème avec MySQL lui-même.

### Étape 4 : Vérifier le fichier .env

Allez dans le dossier du backend :
```bash
cd /var/www/backend
# ou
cd /var/www/transport-backend
```

Vérifiez que le fichier `.env` existe :
```bash
ls -la .env
```

Si le fichier n'existe pas, créez-le :
```bash
nano .env
```

### Étape 5 : Vérifier les variables d'environnement MySQL

Affichez le contenu du `.env` (sans afficher les mots de passe) :
```bash
cat .env | grep DB_
```

Vous devriez avoir quelque chose comme :
```env
DB_HOST=localhost
DB_USER=root
DB_PASS=votre_mot_de_passe
DB_NAME_PROD=bus_app_prod
```

**⚠️ Points importants :**
- `DB_HOST` doit être `localhost` ou `127.0.0.1` (pas l'IP externe)
- `DB_USER` doit être un utilisateur MySQL qui existe
- `DB_PASS` doit être le bon mot de passe
- `DB_NAME_PROD` doit être une base de données qui existe

### Étape 6 : Vérifier que la base de données existe

Connectez-vous à MySQL :
```bash
mysql -u root -p
```

Dans MySQL, vérifiez les bases de données :
```sql
SHOW DATABASES;
```

Vous devriez voir `bus_app_prod` (ou le nom que vous avez configuré).

**Si la base n'existe pas, créez-la :**
```sql
CREATE DATABASE bus_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Étape 7 : Vérifier que l'utilisateur MySQL existe et a les permissions

Connectez-vous à MySQL :
```bash
mysql -u root -p
```

Vérifiez les utilisateurs :
```sql
SELECT user, host FROM mysql.user;
```

**Si l'utilisateur n'existe pas, créez-le :**
```sql
-- Remplacez 'votre_mot_de_passe' par un mot de passe fort
CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Si vous utilisez root, vérifiez qu'il peut se connecter :**
```sql
-- Vérifier les permissions root
SELECT user, host, plugin FROM mysql.user WHERE user='root';
```

### Étape 8 : Tester la connexion avec les identifiants du .env

Depuis le serveur, testez la connexion avec les mêmes identifiants que dans `.env` :
```bash
# Remplacez les valeurs par celles de votre .env
mysql -h localhost -u root -p bus_app_prod
# ou
mysql -h 127.0.0.1 -u bus_user -p bus_app_prod
```

Si ça fonctionne, les identifiants sont corrects.

### Étape 9 : Vérifier les logs du backend

Si le backend tourne avec PM2 :
```bash
pm2 logs
# ou
pm2 logs transport-backend
```

Cherchez les erreurs de connexion MySQL. Les erreurs courantes sont :
- `ECONNREFUSED` → MySQL n'est pas démarré ou n'écoute pas
- `Access denied` → Mauvais utilisateur/mot de passe
- `Unknown database` → La base de données n'existe pas
- `ETIMEDOUT` → Problème de réseau/firewall

### Étape 10 : Vérifier NODE_ENV

Assurez-vous que `NODE_ENV=production` est dans votre `.env` :
```bash
cat .env | grep NODE_ENV
```

Le backend utilise `NODE_ENV` pour choisir la configuration MySQL (production, development, test).

## 🔧 Solutions Courantes

### Solution 1 : MySQL n'est pas démarré

```bash
systemctl start mysql
systemctl enable mysql
```

### Solution 2 : Le fichier .env n'existe pas ou est mal configuré

Créez/modifiez le `.env` :
```bash
cd /var/www/backend
nano .env
```

Contenu minimal :
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DB_HOST=localhost
DB_USER=root
DB_PASS=votre_mot_de_passe_mysql
DB_NAME_PROD=bus_app_prod

JWT_SECRET=votre_secret_jwt_tres_long_et_securise_minimum_32_caracteres
```

### Solution 3 : La base de données n'existe pas

```bash
mysql -u root -p
```

```sql
CREATE DATABASE bus_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### Solution 4 : L'utilisateur MySQL n'existe pas ou n'a pas les permissions

```bash
mysql -u root -p
```

```sql
-- Créer l'utilisateur
CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe_fort';

-- Donner les permissions
GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';

-- Appliquer les changements
FLUSH PRIVILEGES;

-- Vérifier
SHOW GRANTS FOR 'bus_user'@'localhost';

EXIT;
```

Puis mettez à jour votre `.env` :
```env
DB_USER=bus_user
DB_PASS=votre_mot_de_passe_fort
```

### Solution 5 : Redémarrer le backend après modification du .env

Après avoir modifié le `.env`, redémarrez le backend :
```bash
pm2 restart transport-backend
# ou
pm2 restart all
```

Vérifiez les logs :
```bash
pm2 logs transport-backend --lines 50
```

### Solution 6 : Vérifier que MySQL écoute sur localhost

Vérifiez le fichier de configuration MySQL :
```bash
cat /etc/mysql/mysql.conf.d/mysqld.cnf | grep bind-address
```

Il devrait être :
```
bind-address = 127.0.0.1
```

**⚠️ Ne mettez JAMAIS `0.0.0.0` pour la sécurité !**

## 🧪 Test Complet de Connexion

Exécutez ce script de test depuis le serveur :

```bash
cd /var/www/backend

# Charger les variables d'environnement
source <(grep -v '^#' .env | sed 's/^/export /')

# Tester la connexion
mysql -h ${DB_HOST:-localhost} -u ${DB_USER:-root} -p${DB_PASS} ${DB_NAME_PROD} -e "SELECT 1;" 2>&1
```

Si vous voyez `1`, la connexion fonctionne !

## 📋 Checklist de Vérification

- [ ] MySQL est démarré (`systemctl status mysql`)
- [ ] MySQL écoute sur le port 3306 (`netstat -tlnp | grep 3306`)
- [ ] Le fichier `.env` existe dans `/var/www/backend`
- [ ] Les variables `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME_PROD` sont définies dans `.env`
- [ ] `NODE_ENV=production` est dans `.env`
- [ ] La base de données existe (`mysql -u root -p` puis `SHOW DATABASES;`)
- [ ] L'utilisateur MySQL existe et a les permissions (`SELECT user FROM mysql.user;`)
- [ ] La connexion directe fonctionne (`mysql -h localhost -u root -p`)
- [ ] Le backend a été redémarré après modification du `.env` (`pm2 restart`)
- [ ] Les logs ne montrent plus d'erreurs MySQL (`pm2 logs`)

## 🆘 Si Rien Ne Fonctionne

1. **Vérifiez les logs MySQL :**
```bash
tail -f /var/log/mysql/error.log
```

2. **Vérifiez les logs système :**
```bash
journalctl -u mysql -n 50
```

3. **Réinstallez MySQL si nécessaire :**
```bash
apt remove --purge mysql-server mysql-common
apt autoremove
apt install mysql-server
mysql_secure_installation
```

## 📞 Informations à Me Fournir

Si le problème persiste, envoyez-moi :

1. Le résultat de `systemctl status mysql`
2. Le résultat de `cat .env | grep DB_` (masquez le mot de passe)
3. Le résultat de `pm2 logs transport-backend --lines 20`
4. Le résultat de `mysql -u root -p -e "SHOW DATABASES;"`


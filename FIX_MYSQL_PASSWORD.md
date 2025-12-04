# 🔧 Correction Rapide - Erreur MySQL "using password: NO"

## ❌ Problème Identifié

```
Access denied for user 'bus_user'@'localhost' (using password: NO)
```

**Cela signifie que :**
- Le backend essaie de se connecter avec `bus_user`
- Mais il **n'envoie PAS de mot de passe** (`using password: NO`)
- Le fichier `.env` n'a probablement pas `DB_PASS` ou il est vide

## ✅ Solution Rapide

### Étape 1 : Connectez-vous au serveur

```bash
ssh root@46.250.244.59
```

### Étape 2 : Allez dans le dossier du backend

```bash
cd /var/www/Backend_Trans
```

### Étape 3 : Vérifiez le fichier .env

```bash
cat .env | grep DB_
```

Vous devriez voir quelque chose comme :
```
DB_HOST=localhost
DB_USER=bus_user
DB_PASS=
DB_NAME_PROD=bus_app_prod
```

**⚠️ Si `DB_PASS=` est vide, c'est le problème !**

### Étape 4 : Vérifiez le mot de passe MySQL de `bus_user`

Connectez-vous à MySQL :
```bash
mysql -u root -p
```

Vérifiez si l'utilisateur `bus_user` existe :
```sql
SELECT user, host FROM mysql.user WHERE user='bus_user';
```

**Si l'utilisateur n'existe pas, créez-le :**
```sql
-- Remplacez 'VOTRE_MOT_DE_PASSE_FORT' par un mot de passe sécurisé
CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'VOTRE_MOT_DE_PASSE_FORT';
GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Si l'utilisateur existe, notez son mot de passe ou réinitialisez-le :**
```sql
-- Réinitialiser le mot de passe
ALTER USER 'bus_user'@'localhost' IDENTIFIED BY 'VOTRE_MOT_DE_PASSE_FORT';
FLUSH PRIVILEGES;
EXIT;
```

### Étape 5 : Mettez à jour le fichier .env

```bash
nano .env
```

**Assurez-vous d'avoir :**
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DB_HOST=localhost
DB_USER=bus_user
DB_PASS=VOTRE_MOT_DE_PASSE_FORT
DB_NAME_PROD=bus_app_prod

JWT_SECRET=votre_secret_jwt_tres_long_et_securise_minimum_32_caracteres
```

**⚠️ IMPORTANT :**
- `DB_PASS` doit avoir une valeur (pas vide)
- Pas d'espaces avant/après le `=`
- Pas de guillemets autour de la valeur

### Étape 6 : Vérifiez que le .env est correct

```bash
# Vérifier que DB_PASS n'est pas vide
cat .env | grep DB_PASS
```

Vous devriez voir :
```
DB_PASS=VOTRE_MOT_DE_PASSE_FORT
```

**Pas :**
```
DB_PASS=
DB_PASS=""
DB_PASS=''
```

### Étape 7 : Testez la connexion MySQL

```bash
# Remplacez VOTRE_MOT_DE_PASSE_FORT par le vrai mot de passe
mysql -h localhost -u bus_user -pVOTRE_MOT_DE_PASSE_FORT bus_app_prod -e "SELECT 1;"
```

Si ça fonctionne, la connexion est OK.

### Étape 8 : Redémarrez le backend avec PM2

```bash
pm2 restart Backend_Trans
```

### Étape 9 : Vérifiez les logs

```bash
pm2 logs Backend_Trans --lines 30
```

Vous ne devriez plus voir l'erreur `using password: NO`.

### Étape 10 : Testez l'API

Depuis Postman ou votre navigateur :
```
http://46.250.244.59:3000/api/villes
```

Ça devrait fonctionner maintenant !

## 🔍 Vérification Complète

Exécutez ces commandes pour vérifier :

```bash
cd /var/www/Backend_Trans

# 1. Vérifier que .env existe
ls -la .env

# 2. Vérifier les variables DB_ (masquer le mot de passe)
cat .env | grep DB_ | sed 's/DB_PASS=.*/DB_PASS=***masqué***/'

# 3. Vérifier que DB_PASS n'est pas vide
if grep -q "^DB_PASS=$" .env || grep -q "^DB_PASS=\"\"" .env || grep -q "^DB_PASS=''" .env; then
    echo "❌ DB_PASS est vide dans .env !"
else
    echo "✅ DB_PASS est défini"
fi

# 4. Tester la connexion MySQL
source <(grep -v '^#' .env | sed 's/^/export /')
mysql -h ${DB_HOST:-localhost} -u ${DB_USER:-bus_user} -p${DB_PASS} ${DB_NAME_PROD} -e "SELECT 1;" 2>&1
```

## 🆘 Si Ça Ne Fonctionne Toujours Pas

### Option 1 : Utiliser root au lieu de bus_user

Si vous préférez utiliser `root` temporairement :

```bash
nano .env
```

Changez :
```env
DB_USER=root
DB_PASS=votre_mot_de_passe_root
```

Puis :
```bash
pm2 restart Backend_Trans
```

### Option 2 : Vérifier que MySQL accepte les connexions

```bash
# Vérifier que MySQL écoute
netstat -tlnp | grep 3306

# Vérifier le statut MySQL
systemctl status mysql
```

### Option 3 : Vérifier les permissions du fichier .env

```bash
ls -la .env
chmod 600 .env  # Sécuriser le fichier
```

## 📋 Checklist

- [ ] Le fichier `.env` existe dans `/var/www/Backend_Trans`
- [ ] `DB_PASS` est défini et n'est pas vide
- [ ] `DB_USER` correspond à un utilisateur MySQL qui existe
- [ ] L'utilisateur MySQL a un mot de passe défini
- [ ] L'utilisateur MySQL a les permissions sur `bus_app_prod`
- [ ] La base de données `bus_app_prod` existe
- [ ] Le backend a été redémarré avec `pm2 restart Backend_Trans`
- [ ] Les logs ne montrent plus l'erreur `using password: NO`


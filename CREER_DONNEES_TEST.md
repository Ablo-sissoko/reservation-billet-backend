# 🧪 Créer des Données de Test

## Problème

La base de données est vide, donc :
- ❌ Impossible de se connecter (pas d'utilisateurs)
- ❌ Aucune donnée affichée (pas de compagnies, postes, etc.)

## ✅ Solution : Créer des Données de Test

### Option 1 : Utiliser le Script Automatique (Recommandé)

Sur le serveur, exécutez :

```bash
cd /var/www/Backend_Trans
node scripts/create-test-data.js
```

Ce script crée :
- ✅ Un utilisateur de test (téléphone: `79062190`, mot de passe: `password123`)
- ✅ Une compagnie de test (téléphone: `20223456`, mot de passe: `compagnie123`)
- ✅ Un bus de test
- ✅ Un poste de test

### Option 2 : Exécuter les Seeders

Si vous avez des seeders pour les données initiales :

```bash
cd /var/www/Backend_Trans

# Exécuter tous les seeders
npx sequelize-cli db:seed:all --env production

# Ou un seeder spécifique (ex: villes)
npx sequelize-cli db:seed --seed 20250921-insert-villes-mali.js --env production
```

### Option 3 : Créer un Utilisateur Manuellement via l'API

Utilisez l'endpoint d'inscription :

**POST** `http://46.250.244.59:3000/api/users/register`

Body (JSON):
```json
{
  "nom": "Votre",
  "prenom": "Nom",
  "telephone": "79062190",
  "email": "test@example.com",
  "mot_de_passe": "password123"
}
```

## 📋 Informations de Connexion (Après Script)

### Utilisateur de Test
- **Téléphone:** `79062190`
- **Mot de passe:** `password123`

### Compagnie de Test
- **Téléphone:** `20223456`
- **Mot de passe:** `compagnie123`

## 🔍 Vérifier les Données

### Vérifier les utilisateurs
```bash
mysql -u bus_user -pTaliba2024!Super bus_app_prod -e "SELECT id, nom, prenom, telephone FROM Users;"
```

### Vérifier les compagnies
```bash
mysql -u bus_user -pTaliba2024!Super bus_app_prod -e "SELECT id, nom, telephone FROM Compagnies;"
```

### Vérifier les villes
```bash
mysql -u bus_user -pTaliba2024!Super bus_app_prod -e "SELECT COUNT(*) as total FROM Villes;"
```

## 🆘 Si le Script Échoue

1. **Vérifier la connexion à la base de données:**
   ```bash
   mysql -u bus_user -pTaliba2024!Super bus_app_prod -e "SELECT 1;"
   ```

2. **Vérifier que les tables existent:**
   ```bash
   mysql -u bus_user -pTaliba2024!Super bus_app_prod -e "SHOW TABLES;"
   ```

3. **Vérifier les logs:**
   ```bash
   pm2 logs Backend_Trans --lines 20
   ```

## 📝 Créer Plus de Données

Pour créer plus de données de test (trajets, réservations, etc.), vous pouvez :

1. **Utiliser l'API** pour créer des données via Postman ou l'application
2. **Créer des seeders** supplémentaires
3. **Modifier le script** `create-test-data.js` pour ajouter plus de données

## ✅ Après Création des Données

1. **Tester la connexion** depuis l'application mobile
2. **Vérifier que les données s'affichent** (compagnies, postes, etc.)
3. **Tester les fonctionnalités** (recherche, réservation, etc.)


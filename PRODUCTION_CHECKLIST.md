# ✅ Checklist de Production - Backend

## 🔐 Sécurité

- [ ] Fichier `.env` créé et configuré (NE JAMAIS le commiter)
- [ ] `JWT_SECRET` défini et contient au moins 32 caractères
- [ ] Mots de passe de base de données forts
- [ ] CORS configuré avec origines spécifiques (pas `origin: true`)
- [ ] Helmet activé en production
- [ ] Rate limiting configuré
- [ ] Firewall (UFW) configuré
- [ ] HTTPS configuré (Let's Encrypt recommandé)
- [ ] Variables d'environnement sensibles non loggées

## 🗄️ Base de Données

- [ ] Base de données de production créée
- [ ] Utilisateur MySQL créé avec privilèges limités
- [ ] Migrations exécutées : `npm run migrate:prod`
- [ ] Backups automatiques configurés
- [ ] Index créés pour les requêtes fréquentes

## 🚀 Déploiement

- [ ] Code déployé sur le serveur
- [ ] Dépendances installées : `npm install --production`
- [ ] PM2 configuré et application démarrée
- [ ] PM2 startup configuré : `pm2 startup`
- [ ] Nginx configuré comme reverse proxy (optionnel)
- [ ] Ports ouverts dans le firewall

## 📁 Fichiers et Répertoires

- [ ] Répertoire `uploads/` créé avec permissions correctes
- [ ] Répertoire `logs/` créé
- [ ] `.gitignore` configuré correctement
- [ ] Fichiers sensibles exclus du Git

## ⚙️ Configuration

- [ ] `NODE_ENV=production` dans `.env`
- [ ] `PORT` configuré
- [ ] `HOST=0.0.0.0` pour écouter sur toutes les interfaces
- [ ] Variables d'environnement toutes définies
- [ ] `ALLOWED_ORIGINS` configuré avec les domaines autorisés

## 🔍 Tests

- [ ] API accessible : `curl http://localhost:3000/api/villes`
- [ ] Logs PM2 vérifiés : `pm2 logs`
- [ ] Pas d'erreurs dans les logs
- [ ] Connexion base de données fonctionnelle
- [ ] Upload de fichiers testé

## 📊 Monitoring

- [ ] PM2 monitoring activé : `pm2 monit`
- [ ] Logs configurés et accessibles
- [ ] Alertes configurées (optionnel)
- [ ] Métriques de performance surveillées

## 🔄 Maintenance

- [ ] Script de déploiement testé
- [ ] Procédure de rollback documentée
- [ ] Backups automatiques configurés
- [ ] Plan de mise à jour documenté

## 📝 Documentation

- [ ] Guide de déploiement à jour
- [ ] Variables d'environnement documentées
- [ ] Procédures d'urgence documentées
- [ ] Contacts support identifiés

## 🆘 En Cas de Problème

1. Vérifier les logs : `pm2 logs transport-backend`
2. Vérifier le statut : `pm2 status`
3. Vérifier la configuration : `cat .env`
4. Tester manuellement : `NODE_ENV=production node server.js`
5. Vérifier la base de données : `mysql -u user -p database`


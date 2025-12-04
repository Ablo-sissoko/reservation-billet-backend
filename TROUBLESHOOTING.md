# 🔧 Guide de Dépannage - Connexion Backend

## ❌ Problème : Erreurs "Network Error" depuis l'émulateur Android

### ✅ Solutions appliquées

1. **Serveur écoute sur toutes les interfaces** (`0.0.0.0`)
   - Permet les connexions depuis l'émulateur Android (10.0.2.2)
   - Permet les connexions depuis les appareils physiques (IP locale)

2. **CORS configuré pour développement**
   - Permet toutes les origines en développement
   - Headers autorisés correctement configurés

3. **Helmet désactivé en développement**
   - Content Security Policy désactivée pour éviter les blocages

## 🚀 Vérifications à faire

### 1. Vérifier que le serveur est démarré

```bash
cd backend
node server
```

Vous devriez voir :
```
🚀 Serveur démarré sur http://0.0.0.0:3000
📝 Environnement: development
🌐 Accessible depuis:
   - Local: http://localhost:3000
   - Réseau: http://[VOTRE_IP_LOCALE]:3000
   - Émulateur Android: http://10.0.2.2:3000
   - IP locale détectée: http://192.168.x.x:3000
```

### 2. Tester la connexion depuis votre navigateur

Ouvrez dans votre navigateur :
- `http://localhost:3000/api/villes` 
- Devrait retourner une liste de villes (ou une erreur JSON, mais pas "Cannot GET")

### 3. Vérifier le firewall Windows

Le firewall Windows peut bloquer le port 3000 :

1. Ouvrir **Pare-feu Windows Defender**
2. Cliquer sur **Paramètres avancés**
3. **Règles de trafic entrant** → **Nouvelle règle**
4. **Port** → **TCP** → **3000** → **Autoriser la connexion**
5. Appliquer à tous les profils

### 4. Vérifier que MySQL est démarré (si nécessaire)

Si vous voyez des erreurs de base de données :
```bash
# Windows (si MySQL est installé comme service)
net start MySQL80

# Ou démarrer MySQL manuellement depuis XAMPP/WAMP/etc.
```

### 5. Tester depuis l'émulateur Android

Dans l'émulateur Android, l'URL `10.0.2.2` pointe vers `localhost` de votre machine.

**Vérification dans l'app :**
- Les logs devraient afficher : `🌐 API Base URL: http://10.0.2.2:3000/api`
- Si vous voyez toujours des erreurs, vérifiez que le serveur est bien démarré

### 6. Pour un appareil physique

Si vous testez sur un appareil physique :

1. **Trouver votre IP locale** :
   ```powershell
   ipconfig
   # Chercher "IPv4 Address" (ex: 192.168.1.100)
   ```

2. **Modifier `myApp/app.json`** :
   ```json
   "extra": {
     "apiUrl": "http://192.168.1.100:3000/api"
   }
   ```

3. **Vérifier que l'appareil et le PC sont sur le même WiFi**

## 🔍 Commandes utiles

### Vérifier si le port 3000 est utilisé

```powershell
netstat -ano | findstr :3000
```

### Tuer un processus sur le port 3000

```powershell
# Trouver le PID avec la commande ci-dessus
taskkill /PID [NUMERO_PID] /F
```

### Tester la connexion avec curl

```powershell
curl http://localhost:3000/api/villes
```

## ⚠️ Problèmes courants

### "Cannot GET /api/..."
- Le serveur n'est pas démarré
- Le port est incorrect
- Les routes ne sont pas bien configurées

### "Network Error" depuis l'app
- Le serveur n'écoute pas sur `0.0.0.0`
- Le firewall bloque le port
- L'URL dans l'app est incorrecte
- Le serveur n'est pas démarré

### "ECONNREFUSED"
- Le serveur n'est pas démarré
- Le port est incorrect
- Le firewall bloque la connexion

## ✅ Checklist de vérification

- [ ] Le serveur backend est démarré (`node server`)
- [ ] Le serveur affiche "Serveur démarré sur http://0.0.0.0:3000"
- [ ] Le port 3000 n'est pas bloqué par le firewall
- [ ] MySQL est démarré (si nécessaire)
- [ ] L'URL dans `myApp/app.json` est correcte
- [ ] Pour émulateur : URL = `http://10.0.2.2:3000/api`
- [ ] Pour appareil physique : URL = `http://[VOTRE_IP]:3000/api`
- [ ] L'app et le serveur sont sur le même réseau (appareil physique)

## 🆘 Si rien ne fonctionne

1. **Redémarrer le serveur** :
   ```bash
   # Arrêter (Ctrl+C)
   # Puis redémarrer
   node server
   ```

2. **Redémarrer l'app Expo** :
   ```bash
   # Dans myApp
   expo start --clear
   ```

3. **Vérifier les logs** :
   - Logs du serveur backend
   - Logs de l'app React Native (Metro bundler)
   - Logs de l'émulateur Android

4. **Tester avec Postman/Insomnia** :
   - Tester `http://localhost:3000/api/villes`
   - Si ça fonctionne, le problème vient de la configuration de l'app


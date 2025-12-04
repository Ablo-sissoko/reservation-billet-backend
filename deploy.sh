#!/bin/bash

# Script de déploiement automatisé
# Usage: ./deploy.sh

set -e  # Arrêter en cas d'erreur

echo "🚀 Démarrage du déploiement..."

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "server.js" ]; then
    echo -e "${RED}❌ Erreur: server.js non trouvé. Exécutez ce script depuis le répertoire backend.${NC}"
    exit 1
fi

# Vérifier que .env existe
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  Fichier .env non trouvé. Création depuis .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${YELLOW}⚠️  Veuillez éditer .env avec vos valeurs avant de continuer.${NC}"
        exit 1
    else
        echo -e "${RED}❌ .env.example non trouvé.${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}✅ Vérifications préliminaires OK${NC}"

# Installer les dépendances
echo "📦 Installation des dépendances..."
npm install --production

# Créer les répertoires nécessaires
echo "📁 Création des répertoires..."
mkdir -p uploads/buses uploads/compagnies uploads/postes uploads/users
mkdir -p logs
chmod -R 755 uploads
chmod 755 logs

# Exécuter les migrations
echo "🗄️  Exécution des migrations..."
if command -v npx &> /dev/null; then
    npx sequelize-cli db:migrate --env production || echo -e "${YELLOW}⚠️  Avertissement: Erreur lors des migrations (peut être normal si déjà à jour)${NC}"
else
    echo -e "${YELLOW}⚠️  sequelize-cli non trouvé. Migrations ignorées.${NC}"
fi

# Redémarrer avec PM2
if command -v pm2 &> /dev/null; then
    echo "🔄 Redémarrage avec PM2..."
    if pm2 list | grep -q "transport-backend"; then
        pm2 restart transport-backend --update-env
        echo -e "${GREEN}✅ Application redémarrée${NC}"
    else
        pm2 start ecosystem.config.js --env production
        pm2 save
        echo -e "${GREEN}✅ Application démarrée${NC}"
    fi
    
    echo ""
    echo -e "${GREEN}📊 Statut PM2:${NC}"
    pm2 status
    
    echo ""
    echo -e "${GREEN}✅ Déploiement terminé avec succès!${NC}"
    echo ""
    echo "📝 Commandes utiles:"
    echo "   - Voir les logs: pm2 logs transport-backend"
    echo "   - Surveiller: pm2 monit"
    echo "   - Redémarrer: pm2 restart transport-backend"
else
    echo -e "${YELLOW}⚠️  PM2 non trouvé. Démarrage manuel requis.${NC}"
    echo "   Exécutez: NODE_ENV=production node server.js"
fi


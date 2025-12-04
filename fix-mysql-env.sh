#!/bin/bash

# 🔧 Script de Correction - Problème MySQL "using password: NO"
# Usage: ./fix-mysql-env.sh

echo "🔧 Correction du fichier .env pour MySQL"
echo "========================================"
echo ""

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

error() {
    echo -e "${RED}❌ $1${NC}"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

info() {
    echo "ℹ️  $1"
}

# Vérifier qu'on est dans le bon répertoire
if [ ! -f "package.json" ]; then
    error "Vous n'êtes pas dans le répertoire du backend"
    info "Exécutez: cd /var/www/Backend_Trans"
    exit 1
fi

# Vérifier que .env existe
if [ ! -f ".env" ]; then
    error "Le fichier .env n'existe pas !"
    info "Création du fichier .env..."
    cat > .env << 'EOF'
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

DB_HOST=localhost
DB_USER=bus_user
DB_PASS=
DB_NAME_PROD=bus_app_prod

JWT_SECRET=
EOF
    warning "Fichier .env créé avec des valeurs par défaut"
    warning "Vous devez maintenant le modifier avec: nano .env"
    exit 1
fi

success "Fichier .env trouvé"
echo ""

# Vérifier DB_PASS
echo "📊 Vérification de DB_PASS..."
DB_PASS_LINE=$(grep "^DB_PASS=" .env)

if [ -z "$DB_PASS_LINE" ]; then
    error "DB_PASS n'est pas défini dans .env"
    warning "Ajoutez: DB_PASS=votre_mot_de_passe"
    exit 1
fi

# Vérifier si DB_PASS est vide
if echo "$DB_PASS_LINE" | grep -qE "^DB_PASS=$|^DB_PASS=\"\"|^DB_PASS=''"; then
    error "DB_PASS est vide dans .env !"
    echo ""
    warning "C'est le problème ! Le backend ne peut pas se connecter sans mot de passe."
    echo ""
    info "Pour corriger :"
    echo "  1. Ouvrez le fichier: nano .env"
    echo "  2. Trouvez la ligne: DB_PASS="
    echo "  3. Ajoutez le mot de passe: DB_PASS=votre_mot_de_passe_mysql"
    echo "  4. Sauvegardez (Ctrl+O, Entrée, Ctrl+X)"
    echo ""
    info "Si vous ne connaissez pas le mot de passe de 'bus_user', créez-le :"
    echo "  mysql -u root -p"
    echo "  CREATE USER 'bus_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';"
    echo "  GRANT ALL PRIVILEGES ON bus_app_prod.* TO 'bus_user'@'localhost';"
    echo "  FLUSH PRIVILEGES;"
    echo "  EXIT;"
    exit 1
fi

success "DB_PASS est défini"
echo ""

# Afficher la configuration (masquer le mot de passe)
echo "📋 Configuration actuelle (mot de passe masqué):"
grep "^DB_" .env | sed 's/DB_PASS=.*/DB_PASS=***masqué***/'
echo ""

# Charger les variables
export $(grep -v '^#' .env | xargs)

# Déterminer DB_NAME selon NODE_ENV
if [ "$NODE_ENV" = "production" ]; then
    DB_NAME="${DB_NAME_PROD:-bus_app_prod}"
elif [ "$NODE_ENV" = "test" ]; then
    DB_NAME="${DB_NAME_TEST:-bus_app_test}"
else
    DB_NAME="${DB_NAME:-bus_app}"
fi

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_USER="${DB_USER:-root}"

# Tester la connexion
echo "📊 Test de connexion MySQL..."
if mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1;" >/dev/null 2>&1; then
    success "Connexion MySQL réussie !"
    echo ""
    
    # Vérifier la base de données
    if mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "USE $DB_NAME;" >/dev/null 2>&1; then
        success "La base de données '$DB_NAME' existe et est accessible"
        echo ""
        echo "✅ Tout est correct !"
        echo ""
        info "Redémarrez le backend avec:"
        echo "  pm2 restart Backend_Trans"
        echo "  pm2 logs Backend_Trans"
    else
        error "La base de données '$DB_NAME' n'existe pas !"
        warning "Créez-la avec:"
        echo "  mysql -u $DB_USER -p -e \"CREATE DATABASE $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\""
    fi
else
    error "Échec de la connexion MySQL"
    echo ""
    warning "Vérifiez :"
    echo "  1. Le mot de passe dans .env est correct"
    echo "  2. L'utilisateur '$DB_USER' existe dans MySQL"
    echo "  3. MySQL est démarré: systemctl status mysql"
fi

echo ""
echo "========================================"


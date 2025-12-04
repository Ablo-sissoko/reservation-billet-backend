#!/bin/bash

# 🔧 Script de Diagnostic MySQL pour Backend Transport
# Usage: ./test-mysql-connection.sh

echo "🔍 Diagnostic de Connexion MySQL"
echo "================================"
echo ""

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les résultats
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

info() {
    echo -e "ℹ️  $1"
}

# 1. Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    error "Vous n'êtes pas dans le répertoire du backend"
    info "Exécutez: cd /var/www/backend (ou le chemin de votre backend)"
    exit 1
fi

success "Répertoire backend trouvé"
echo ""

# 2. Vérifier que le fichier .env existe
if [ ! -f ".env" ]; then
    error "Le fichier .env n'existe pas !"
    warning "Créez-le avec: nano .env"
    exit 1
fi

success "Fichier .env trouvé"
echo ""

# 3. Charger les variables d'environnement
export $(grep -v '^#' .env | xargs)

# 4. Vérifier NODE_ENV
if [ -z "$NODE_ENV" ]; then
    warning "NODE_ENV n'est pas défini, utilisation de 'production' par défaut"
    NODE_ENV="production"
fi

info "NODE_ENV: $NODE_ENV"
echo ""

# 5. Déterminer les variables MySQL selon NODE_ENV
if [ "$NODE_ENV" = "production" ]; then
    DB_NAME="${DB_NAME_PROD:-bus_app_prod}"
elif [ "$NODE_ENV" = "test" ]; then
    DB_NAME="${DB_NAME_TEST:-bus_app_test}"
else
    DB_NAME="${DB_NAME:-bus_app}"
fi

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-}"

info "Configuration MySQL détectée:"
echo "  DB_HOST: $DB_HOST"
echo "  DB_USER: $DB_USER"
echo "  DB_NAME: $DB_NAME"
echo "  DB_PASS: ${DB_PASS:+***masqué***}"
echo ""

# 6. Vérifier que MySQL est démarré
echo "📊 Vérification du service MySQL..."
if systemctl is-active --quiet mysql; then
    success "MySQL est démarré"
else
    error "MySQL n'est pas démarré !"
    warning "Démarrez avec: systemctl start mysql"
    exit 1
fi
echo ""

# 7. Vérifier que MySQL écoute sur le port 3306
echo "📊 Vérification du port MySQL..."
if netstat -tlnp 2>/dev/null | grep -q ":3306" || ss -tlnp 2>/dev/null | grep -q ":3306"; then
    success "MySQL écoute sur le port 3306"
else
    error "MySQL n'écoute pas sur le port 3306"
    warning "Vérifiez avec: systemctl status mysql"
fi
echo ""

# 8. Tester la connexion MySQL
echo "📊 Test de connexion MySQL..."
if [ -z "$DB_PASS" ]; then
    # Pas de mot de passe
    if mysql -h "$DB_HOST" -u "$DB_USER" -e "SELECT 1;" >/dev/null 2>&1; then
        success "Connexion MySQL réussie (sans mot de passe)"
    else
        error "Échec de la connexion MySQL (sans mot de passe)"
        warning "Vérifiez: mysql -h $DB_HOST -u $DB_USER"
    fi
else
    # Avec mot de passe
    if mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1;" >/dev/null 2>&1; then
        success "Connexion MySQL réussie (avec mot de passe)"
    else
        error "Échec de la connexion MySQL (avec mot de passe)"
        warning "Vérifiez: mysql -h $DB_HOST -u $DB_USER -p"
        warning "Le mot de passe dans .env est peut-être incorrect"
    fi
fi
echo ""

# 9. Vérifier que la base de données existe
echo "📊 Vérification de l'existence de la base de données..."
if [ -z "$DB_PASS" ]; then
    if mysql -h "$DB_HOST" -u "$DB_USER" -e "USE $DB_NAME;" >/dev/null 2>&1; then
        success "La base de données '$DB_NAME' existe"
    else
        error "La base de données '$DB_NAME' n'existe pas !"
        warning "Créez-la avec:"
        echo "  mysql -u $DB_USER -e \"CREATE DATABASE $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\""
    fi
else
    if mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "USE $DB_NAME;" >/dev/null 2>&1; then
        success "La base de données '$DB_NAME' existe"
    else
        error "La base de données '$DB_NAME' n'existe pas !"
        warning "Créez-la avec:"
        echo "  mysql -u $DB_USER -p -e \"CREATE DATABASE $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\""
    fi
fi
echo ""

# 10. Vérifier les permissions de l'utilisateur
echo "📊 Vérification des permissions utilisateur..."
if [ -z "$DB_PASS" ]; then
    PERMS=$(mysql -h "$DB_HOST" -u "$DB_USER" -e "SHOW GRANTS FOR '$DB_USER'@'localhost';" 2>/dev/null | grep -i "$DB_NAME")
else
    PERMS=$(mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "SHOW GRANTS FOR '$DB_USER'@'localhost';" 2>/dev/null | grep -i "$DB_NAME")
fi

if [ -n "$PERMS" ]; then
    success "L'utilisateur '$DB_USER' a des permissions sur '$DB_NAME'"
else
    warning "L'utilisateur '$DB_USER' n'a peut-être pas de permissions sur '$DB_NAME'"
    info "Vérifiez avec: mysql -u root -p"
    info "Puis: GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';"
fi
echo ""

# 11. Test de connexion avec Node.js (simulation)
echo "📊 Test de connexion avec les paramètres du backend..."
if [ -z "$DB_PASS" ]; then
    TEST_RESULT=$(mysql -h "$DB_HOST" -u "$DB_USER" "$DB_NAME" -e "SELECT 1 as test;" 2>&1)
else
    TEST_RESULT=$(mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SELECT 1 as test;" 2>&1)
fi

if echo "$TEST_RESULT" | grep -q "test"; then
    success "Test de connexion complet réussi !"
    echo ""
    echo "✅ Tous les tests sont passés !"
    echo ""
    info "Votre backend devrait pouvoir se connecter à MySQL."
    info "Si le backend ne fonctionne toujours pas, redémarrez-le:"
    echo "  pm2 restart transport-backend"
    echo "  pm2 logs transport-backend"
else
    error "Test de connexion échoué"
    echo "Erreur: $TEST_RESULT"
    echo ""
    warning "Consultez TROUBLESHOOTING_MYSQL.md pour plus d'aide"
fi

echo ""
echo "================================"
echo "🔍 Diagnostic terminé"


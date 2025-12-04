// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import du cron job
require('./cron/expireBillets');

// ✅ Créer l’application avant de l’utiliser
const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Configuration CORS pour développement et production
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.ALLOWED_ORIGINS?.split(',') || ['https://votre-domaine.com'] // En production, spécifier les origines autorisées
    : true, // En développement, permettre toutes les origines
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

// ✅ Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors(corsOptions));

// ✅ Servir les fichiers statiques (images uploadées)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

// ✅ Configuration Helmet pour permettre les requêtes depuis l'émulateur
const helmetConfig = process.env.NODE_ENV === 'production' 
  ? helmet() 
  : helmet({
      contentSecurityPolicy: false, // Désactiver en dev pour permettre les requêtes
      crossOriginEmbedderPolicy: false,
    });

app.use(helmetConfig);
// ✅ Logging adapté selon l'environnement
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// ✅ Rate limiting plus strict en production
const rateLimitConfig = process.env.NODE_ENV === 'production'
  ? { windowMs: 15 * 60 * 1000, max: 100 } // 100 requêtes par 15 minutes en production
  : { windowMs: 15 * 60 * 1000, max: 200 }; // 200 requêtes par 15 minutes en développement
app.use(rateLimit(rateLimitConfig));


const db = require('./models');

// Importation des routes
const routeCompagne = require('./routes/routeCompagne');
const trajetRoutes = require('./routes/trajetRoutes');
const busRoutes = require('./routes/busRoutes');
const userRoutes = require('./routes/userRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const rechercheTrajetsRoutes = require('./routes/rechercheTrajetsRoutes');
const paiementRoutes = require('./routes/paiementRoutes');
const ebilletRoutes = require('./routes/ebilletRoutes');
const villeRoutes = require('./routes/villeRoutes');
const posteRoutes = require('./routes/posteRoutes');
const compagnieProfileRoutes = require('./routes/compagnieProfileRoutes');
const avisRoutes = require('./routes/avisRoutes');
const interactionRoutes = require('./routes/interactionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const dashboardSuperAdmin = require('./routes/dashboardSuperAdmin');  
const authSuperAdminRoutes = require('./routes/superAdminAuthRoutes');



// ✅ Routes
app.use('/api/compagnies', routeCompagne);
app.use('/api/trajets', trajetRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/recherchetrajets', rechercheTrajetsRoutes);
app.use('/api/paiements', paiementRoutes);
app.use('/api/ebills', ebilletRoutes);
app.use('/api/villes', villeRoutes);
app.use('/api/postes', posteRoutes);
app.use('/api/compagnies_profile', compagnieProfileRoutes);
app.use('/api/avis', avisRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/dashboard/superadmin', dashboardSuperAdmin);
app.use('/api/superadmin/auth', authSuperAdminRoutes);

// ✅ Middleware de gestion d'erreur (doit être le dernier)
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

// ✅ Gestion des promesses non catchées
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promesse non gérée:', reason);
  // En production, vous pourriez vouloir logger dans un service externe
});

process.on('uncaughtException', (error) => {
  console.error('❌ Exception non capturée:', error);
  // En production, vous devriez redémarrer le processus
  process.exit(1);
});

// ✅ Lancer le serveur sur toutes les interfaces (0.0.0.0) pour permettre les connexions externes
const HOST = process.env.HOST || '0.0.0.0'; // 0.0.0.0 permet les connexions depuis toutes les interfaces

app.listen(PORT, HOST, () => {
  console.log(`🚀 Serveur démarré sur http://${HOST}:${PORT}`);
  console.log(`📝 Environnement: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Accessible depuis:`);
  console.log(`   - Local: http://localhost:${PORT}`);
  console.log(`   - Réseau: http://[VOTRE_IP_LOCALE]:${PORT}`);
  console.log(`   - Émulateur Android: http://10.0.2.2:${PORT}`);
  
  // Afficher l'IP locale si disponible
  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  const addresses = [];
  for (const interfaceName in networkInterfaces) {
    for (const iface of networkInterfaces[interfaceName]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }
  if (addresses.length > 0) {
    console.log(`   - IP locale détectée: http://${addresses[0]}:${PORT}`);
  }
});

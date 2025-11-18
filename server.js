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

// ✅ Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors());

// ✅ Servir les fichiers statiques (images uploadées)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

app.use(helmet());
app.use(morgan("combined"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));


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

// ✅ Lancer le serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});

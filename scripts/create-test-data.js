/**
 * Script pour créer des données de test dans la base de données
 * Usage: node scripts/create-test-data.js
 */

require('dotenv').config();
const { User, Compagnie, Ville, Poste, Trajet, Bus } = require('../models');
const bcrypt = require('bcryptjs');

async function createTestData() {
  try {
    console.log('🚀 Création des données de test...\n');

    // 1. Créer un utilisateur de test
    console.log('📝 Création d\'un utilisateur de test...');
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const [testUser, userCreated] = await User.findOrCreate({
      where: { telephone: '79062190' },
      defaults: {
        nom: 'Test',
        prenom: 'User',
        telephone: '79062190',
        email: 'test@example.com',
        mot_de_passe: hashedPassword,
        role: 'client'
      }
    });

    if (userCreated) {
      console.log('✅ Utilisateur créé:', testUser.telephone);
    } else {
      console.log('ℹ️  Utilisateur existe déjà:', testUser.telephone);
    }

    // 2. Créer une compagnie de test
    console.log('\n📝 Création d\'une compagnie de test...');
    const compagniePassword = await bcrypt.hash('compagnie123', 10);
    
    const [testCompagnie, compagnieCreated] = await Compagnie.findOrCreate({
      where: { telephone: '20223456' },
      defaults: {
        nom: 'Transport Express Mali',
        adresse: 'Bamako, Mali',
        telephone: '20223456',
        email: 'contact@transport-express.ml',
        password: compagniePassword,
        logo_url: null,
        conditions_embarquement: 'Arriver 30 minutes avant le départ',
        conditions_annulation: 'Annulation possible jusqu\'à 24h avant',
        conditions_billet_rate: 'Billet valable uniquement pour la date indiquée'
      }
    });

    if (compagnieCreated) {
      console.log('✅ Compagnie créée:', testCompagnie.nom);
    } else {
      console.log('ℹ️  Compagnie existe déjà:', testCompagnie.nom);
    }

    // 3. Vérifier les villes
    console.log('\n📝 Vérification des villes...');
    const villesCount = await Ville.count();
    console.log(`ℹ️  Nombre de villes dans la base: ${villesCount}`);
    
    if (villesCount === 0) {
      console.log('⚠️  Aucune ville trouvée. Exécutez le seeder des villes:');
      console.log('   npx sequelize-cli db:seed --seed 20250921-insert-villes-mali.js --env production');
    }

    // 4. Créer un bus de test
    console.log('\n📝 Création d\'un bus de test...');
    const [testBus, busCreated] = await Bus.findOrCreate({
      where: { 
        compagnie_id: testCompagnie.id,
        numero_immatriculation: 'TEM-001'
      },
      defaults: {
        compagnie_id: testCompagnie.id,
        numero_immatriculation: 'TEM-001',
        nombre_places: 50,
        type: 'Grand bus',
        statut: 'disponible'
      }
    });

    if (busCreated) {
      console.log('✅ Bus créé:', testBus.numero_immatriculation);
    } else {
      console.log('ℹ️  Bus existe déjà:', testBus.numero_immatriculation);
    }

    // 5. Créer un poste de test
    console.log('\n📝 Création d\'un poste de test...');
    const [testPoste, posteCreated] = await Poste.findOrCreate({
      where: {
        compagnie_id: testCompagnie.id,
        titre: 'Nouvelle ligne Bamako - Kayes'
      },
      defaults: {
        compagnie_id: testCompagnie.id,
        titre: 'Nouvelle ligne Bamako - Kayes',
        description: 'Découvrez notre nouvelle ligne directe entre Bamako et Kayes. Confort garanti !',
        image: null
      }
    });

    if (posteCreated) {
      console.log('✅ Poste créé:', testPoste.titre);
    } else {
      console.log('ℹ️  Poste existe déjà:', testPoste.titre);
    }

    // 6. Résumé
    console.log('\n✅ Données de test créées avec succès !\n');
    console.log('📋 Informations de connexion:');
    console.log('   Utilisateur:');
    console.log('     Téléphone: 79062190');
    console.log('     Mot de passe: password123');
    console.log('   Compagnie:');
    console.log('     Téléphone: 20223456');
    console.log('     Mot de passe: compagnie123');
    console.log('\n💡 Pour créer plus de données, exécutez les seeders:');
    console.log('   npx sequelize-cli db:seed:all --env production');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la création des données:', error);
    process.exit(1);
  }
}

// Exécuter le script
createTestData();


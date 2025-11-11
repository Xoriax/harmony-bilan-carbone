import 'dotenv/config'
import mongoose from 'mongoose'
import Catégorie from '../models/Catégorie'
import { Question } from '../models/Question'
import { Association } from '../models/Association'
import { TypeAssociation } from '../models/TypeAssociation'
import bcrypt from 'bcryptjs'

const seedData = async () => {
  try {
    console.log('Initialisation des données...')

    await Catégorie.deleteMany({})
    await Question.deleteMany({})
    await TypeAssociation.deleteMany({})
    console.log('Données existantes supprimées')

    const catégories = await Catégorie.insertMany([
      {
        nom: 'Énergie',
        description: 'Consommation énergétique de votre association',
        ordre: 1,
        icone: '',
        couleur: '#f59e0b'
      },
      {
        nom: 'Transport',
        description: 'Déplacements liés à votre activité',
        ordre: 2,
        icone: '',
        couleur: '#3b82f6'
      },
      {
        nom: 'Déchets',
        description: 'Gestion et traitement des déchets',
        ordre: 3,
        icone: '',
        couleur: '#10b981'
      },
      {
        nom: 'Numérique',
        description: 'Usage des outils numériques',
        ordre: 4,
        icone: '',
        couleur: '#8b5cf6'
      }
    ])

    console.log(`${catégories.length} catégories créées`)

    const typesAssociations = await TypeAssociation.insertMany([
      {
        nom: 'Association loi 1901',
        description: 'Association à but non lucratif régie par la loi du 1er juillet 1901',
        couleur: '#3B82F6',
        icone: '🏛️',
        statut: 'actif'
      },
      {
        nom: 'Fondation',
        description: 'Organisation créée par un ou plusieurs donateurs pour une œuvre d\'intérêt général',
        couleur: '#10B981',
        icone: '🏛️',
        statut: 'actif'
      },
      {
        nom: 'Coopérative',
        description: 'Société constituée entre des personnes qui s\'associent pour satisfaire leurs besoins',
        couleur: '#F59E0B',
        icone: '🤝',
        statut: 'actif'
      },
      {
        nom: 'Mutuelle',
        description: 'Société de personnes à but non lucratif organisée pour l\'aide mutuelle',
        couleur: '#8B5CF6',
        icone: '❤️',
        statut: 'actif'
      },
      {
        nom: 'Syndicat',
        description: 'Organisation qui défend les intérêts professionnels de ses membres',
        couleur: '#EF4444',
        icone: '💪',
        statut: 'actif'
      },
      {
        nom: 'Autre',
        description: 'Autre type d\'organisation ou statut spécifique',
        couleur: '#6B7280',
        icone: '📋',
        statut: 'actif'
      }
    ])

    console.log(`${typesAssociations.length} types d'associations créés`)

    const questionsÉnergie = [
      {
        libellé: 'Consommation électrique annuelle',
        aide: 'Indiquez votre consommation totale en kWh (voir factures)',
        type: 'numérique',
        unité: 'kWh',
        obligatoire: true,
        validation: { min: 0, max: 100000 },
        facteurEmission: 0.057,
        ordre: 1,
        catégorieId: (catégories[0] as any)._id.toString()
      },
      {
        libellé: 'Type de chauffage principal',
        aide: 'Sélectionnez votre mode de chauffage principal',
        type: 'choix_unique',
        obligatoire: true,
        validation: {
          options: ['Électrique', 'Gaz naturel', 'Fioul', 'Bois', 'Pompe à chaleur']
        },
        ordre: 2,
        catégorieId: (catégories[0] as any)._id.toString()
      }
    ]

    const questionsTransport = [
      {
        libellé: 'Kilomètres parcourus en voiture',
        aide: 'Estimation annuelle des déplacements en voiture',
        type: 'numérique',
        unité: 'km',
        obligatoire: true,
        validation: { min: 0, max: 50000 },
        facteurEmission: 0.193,
        ordre: 1,
        catégorieId: (catégories[1] as any)._id.toString()
      },
      {
        libellé: 'Utilisation des transports en commun',
        aide: 'Fréquence d\\utilisation des transports publics',
        type: 'choix_unique',
        obligatoire: false,
        validation: {
          options: ['Jamais', 'Occasionnellement', 'Régulièrement', 'Quotidiennement']
        },
        ordre: 2,
        catégorieId: (catégories[1] as any)._id.toString()
      }
    ]

    const toutesQuestions = [...questionsÉnergie, ...questionsTransport]
    await Question.insertMany(toutesQuestions)

    console.log(`${toutesQuestions.length} questions créées`)

    const adminExists = await Association.findOne({ email: 'admin@harmony-assos.fr' })
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10)
      await Association.create({
        nom: 'Administrateur Harmony',
        email: 'admin@harmony-assos.fr',
        password: hashedPassword,
        type: 'Autre',
        role: 'admin',
        statut: 'actif',
        telephone: '01 23 45 67 89',
        adresse: '123 Rue de l\'Administration',
        ville: 'Paris',
        codePostal: '75001',
        secteurActivité: 'Autre'
      })
      console.log('Compte administrateur créé (admin@harmony-assos.fr / admin123)')
    }

    console.log('Données initiales créées avec succès!')
    
  } catch (error) {
    console.error('Erreur lors de l\'initialisation:', error)
    throw error
  }
}

if (require.main === module) {
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/harmony-assos')
    .then(() => {
      console.log('Connexion à MongoDB établie')
      return seedData()
    })
    .then(() => {
      process.exit(0)
    })
    .catch((error) => {
      console.error('Erreur:', error)
      process.exit(1)
    })
}

export { seedData }

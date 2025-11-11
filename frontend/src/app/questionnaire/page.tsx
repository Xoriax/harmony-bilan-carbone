'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Question {
  _id: string
  libellé: string
  aide?: string
  type: string
  unité?: string
  obligatoire: boolean
  options?: string[]
  validation?: {
    min?: number
    max?: number
  }
}

interface Category {
  _id: string
  nom: string
  description?: string
  icone?: string
  couleur?: string
  questions: Question[]
}

export default function QuestionnairePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Pour l'instant, on utilise des données mockées
    // Plus tard, on remplacera par l'appel API
    setCategories([
      {
        _id: '1',
        nom: 'Transport et Déplacements',
        description: 'Déplacements des membres, transport de matériel, événements',
        icone: '',
        couleur: '#3B82F6',
        questions: [
          {
            _id: '1-1',
            libellé: 'Nombre de kilomètres parcourus en voiture par an',
            aide: 'Estimez tous les déplacements en voiture liés à votre association',
            type: 'nombre',
            unité: 'km',
            obligatoire: true,
            validation: { min: 0, max: 100000 }
          },
          {
            _id: '1-2',
            libellé: 'Nombre de trajets en transport en commun par mois',
            type: 'nombre',
            unité: 'trajets',
            obligatoire: false,
            validation: { min: 0, max: 1000 }
          }
        ]
      },
      {
        _id: '2',
        nom: 'Énergie et Chauffage',
        description: 'Consommation énergétique des locaux et équipements',
        icone: '',
        couleur: '#10B981',
        questions: [
          {
            _id: '2-1',
            libellé: 'Consommation électrique annuelle',
            aide: 'Vérifiez vos factures d\'électricité',
            type: 'nombre',
            unité: 'kWh',
            obligatoire: true,
            validation: { min: 0, max: 50000 }
          }
        ]
      }
    ])
    setLoading(false)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-harmony-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du questionnaire...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">{error}</div>
          <Link href="/" className="btn-primary">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-harmony-600 to-green-600 rounded-lg"></div>
              <span className="text-xl font-bold text-gray-900">Harmony</span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login" className="btn-primary">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Questionnaire Bilan Carbone
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Découvrez les questions qui vous permettront de calculer l'empreinte carbone de votre association.
          </p>
          <div className="mt-6 p-4 bg-harmony-50 rounded-lg inline-block">
            <p className="text-sm text-harmony-800">
              <strong> Durée estimée :</strong> 15-20 minutes  <strong> {categories.length} catégories</strong>
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {categories.map((category, index) => (
            <div key={category._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: category.couleur || '#6b7280' }}
                  >
                    {category.icone || `${index + 1}`}
                  </div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {category.nom}
                  </h3>
                  {category.description && (
                    <p className="text-gray-600 mb-4">
                      {category.description}
                    </p>
                  )}
                  
                  <div className="space-y-3">
                    <div className="text-sm text-gray-500 mb-3">
                      <strong>{category.questions.length} questions</strong> dans cette catégorie
                    </div>
                    
                    <div className="space-y-2">
                      {category.questions.slice(0, 3).map((question) => (
                        <div key={question._id} className="flex items-start space-x-2 text-sm">
                          <span className="text-harmony-600 mt-1"></span>
                          <div>
                            <span className="text-gray-700">{question.libellé}</span>
                            {question.unité && (
                              <span className="text-gray-500 ml-1">({question.unité})</span>
                            )}
                            {question.obligatoire && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {category.questions.length > 3 && (
                        <div className="text-sm text-gray-500 ml-4">
                          ... et {category.questions.length - 3} autre(s) question(s)
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="bg-gradient-to-r from-harmony-600 to-green-600 rounded-xl p-8 text-white">
            <h2 className="text-2xl font-bold mb-4">
              Prêt à commencer votre bilan carbone ?
            </h2>
            <p className="text-harmony-100 mb-6 max-w-2xl mx-auto">
              Connectez-vous à votre compte pour accéder au questionnaire complet et obtenir 
              votre bilan carbone personnalisé avec des recommandations d'amélioration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/login"
                className="bg-white text-harmony-600 hover:bg-gray-50 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Se connecter
              </Link>
              <Link
                href="/nouveau-bilan"
                className="border-2 border-white text-white hover:bg-white hover:text-harmony-600 font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                J'ai déjà un compte
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

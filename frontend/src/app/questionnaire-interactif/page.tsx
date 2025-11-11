'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Question {
  _id: string
  type: string
  libellé: string
  aide?: string
  obligatoire: boolean
  unité?: string
  validation?: {
    min?: number
    max?: number
  }
  mappingApiKey: string
}

interface Categorie {
  _id: string
  nom: string
  description?: string
  ordre: number
  icone?: string
  couleur?: string
  questions: Question[]
}

export default function QuestionnaireInteractifPage() {
  const [categories, setCategories] = useState<Categorie[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [bilanContext, setBilanContext] = useState<any>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    const bilanData = localStorage.getItem('current_bilan')
    if (bilanData) {
      setBilanContext(JSON.parse(bilanData))
    }

    const mockCategories: Categorie[] = [
      {
        _id: '1',
        nom: 'Énergie',
        description: 'Consommation électrique et énergétique',
        ordre: 1,
        icone: '⚡',
        couleur: '#f59e0b',
        questions: [
          {
            _id: '1-1',
            type: 'numérique',
            libellé: 'Consommation électrique annuelle',
            aide: 'Consultez vos factures d\'électricité pour obtenir une estimation précise',
            obligatoire: true,
            unité: 'kWh',
            validation: { min: 0, max: 100000 },
            mappingApiKey: 'energie.electricite.kwh'
          },
          {
            _id: '1-2',
            type: 'numérique',
            libellé: 'Consommation de gaz annuelle',
            aide: 'Si vous utilisez le gaz pour le chauffage ou l\'eau chaude',
            obligatoire: false,
            unité: 'kWh',
            validation: { min: 0, max: 50000 },
            mappingApiKey: 'energie.gaz.kwh'
          }
        ]
      },
      {
        _id: '2',
        nom: 'Transport',
        description: 'Déplacements et mobilité',
        ordre: 2,
        icone: '🚗',
        couleur: '#3b82f6',
        questions: [
          {
            _id: '2-1',
            type: 'numérique',
            libellé: 'Kilomètres en voiture par an',
            aide: 'Déplacements liés aux activités de l\'association',
            obligatoire: true,
            unité: 'km',
            validation: { min: 0, max: 50000 },
            mappingApiKey: 'transport.voiture.km'
          },
          {
            _id: '2-2',
            type: 'numérique',
            libellé: 'Kilomètres en train par an',
            aide: 'Déplacements longue distance en train',
            obligatoire: false,
            unité: 'km',
            validation: { min: 0, max: 20000 },
            mappingApiKey: 'transport.train.km'
          }
        ]
      },
      {
        _id: '3',
        nom: 'Alimentation',
        description: 'Restauration et événements',
        ordre: 3,
        icone: '🍽️',
        couleur: '#10b981',
        questions: [
          {
            _id: '3-1',
            type: 'numérique',
            libellé: 'Nombre de repas avec viande par an',
            aide: 'Estimation pour tous les événements organisés',
            obligatoire: true,
            unité: 'repas',
            validation: { min: 0, max: 1000 },
            mappingApiKey: 'alimentation.repas.viande'
          }
        ]
      }
    ]

    setCategories(mockCategories)
    setLoading(false)
  }, [])

  const handleResponse = (questionId: string, value: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }))
    
    const updatedResponses = { ...responses, [questionId]: value }
    localStorage.setItem('questionnaire_responses', JSON.stringify(updatedResponses))
  }

  const validateCurrentStep = () => {
    const currentCategory = categories[currentStep]
    if (!currentCategory) return true

    for (const question of currentCategory.questions) {
      if (question.obligatoire && !responses[question._id]) {
        alert(`La question "${question.libellé}" est obligatoire`)
        return false
      }
    }
    return true
  }

  const nextStep = () => {
    if (!validateCurrentStep()) return

    if (currentStep < categories.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleSubmit()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return

    setIsSubmitting(true)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const totalEmissions = Object.values(responses)
        .filter(v => v && !isNaN(v))
        .reduce((sum: number, val: any) => sum + (parseFloat(val) * 0.2), 0)

      const mockResults = {
        totalKgCO2e: Math.round(totalEmissions),
        parCatégorie: {
          'Énergie': Math.round(totalEmissions * 0.4),
          'Transport': Math.round(totalEmissions * 0.35),
          'Alimentation': Math.round(totalEmissions * 0.25)
        },
        recommandations: [
          'Réduisez votre consommation électrique',
          'Privilégiez les transports en commun',
          'Organisez plus de repas végétariens'
        ]
      }

      const completedBilan = {
        id: Date.now().toString(),
        userId: user?.id || user?.email,
        dateCreation: new Date().toISOString(),
        type: bilanContext?.contexte?.type || 'association',
        periode: bilanContext?.contexte?.periode || new Date().getFullYear().toString(),
        participants: bilanContext?.contexte?.participants || 1,
        nom: bilanContext?.contexte?.nom || `Bilan ${bilanContext?.contexte?.type || 'association'} ${bilanContext?.contexte?.periode || new Date().getFullYear()}`,
        responses: responses,
        results: mockResults,
        statut: 'terminé'
      }

      const existingBilans = JSON.parse(localStorage.getItem('user_bilans') || '[]')
      existingBilans.push(completedBilan)
      localStorage.setItem('user_bilans', JSON.stringify(existingBilans))

      localStorage.setItem('bilan_results', JSON.stringify(mockResults))
      localStorage.removeItem('current_bilan')
      localStorage.removeItem('questionnaire_responses')

      window.location.href = '/resultats-bilan'

    } catch (error) {
      console.error('Erreur lors de la soumission:', error)
      alert('Erreur lors de la soumission du questionnaire')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-harmony-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Accès non autorisé
          </h1>
          <p className="text-gray-600 mb-6">
            Vous devez être connecté pour répondre au questionnaire.
          </p>
          <Link href="/auth/login" className="btn-primary">
            Se connecter
          </Link>
        </div>
      </div>
    )
  }

  const currentCategory = categories[currentStep]
  const progress = ((currentStep + 1) / categories.length) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-harmony-600 to-green-600 rounded-lg"></div>
              <span className="text-xl font-bold text-gray-900">Harmony</span>
            </Link>
            <div className="text-sm text-gray-600">
              Étape {currentStep + 1} sur {categories.length}
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative py-4">
            <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
              <div 
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-harmony-600 to-green-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              {categories.map((cat, index) => (
                <span key={cat._id} className={index === currentStep ? 'font-semibold text-harmony-600' : ''}>
                  {cat.nom}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {currentCategory && (
          <div>
            <div className="text-center mb-8">
              <div 
                className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4"
                style={{ backgroundColor: currentCategory.couleur }}
              >
                {currentCategory.icone}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {currentCategory.nom}
              </h1>
              <p className="text-gray-600 text-lg">
                {currentCategory.description}
              </p>
            </div>

            <div className="card max-w-2xl mx-auto">
              <div className="space-y-8">
                {currentCategory.questions.map((question, index) => (
                  <div key={question._id}>
                    <label className="block text-lg font-medium text-gray-900 mb-3">
                      {question.libellé}
                      {question.obligatoire && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    
                    {question.aide && (
                      <div className="bg-blue-50 p-3 rounded-lg mb-4">
                        <p className="text-sm text-blue-800">
                          💡 {question.aide}
                        </p>
                      </div>
                    )}

                    <div className="relative">
                      <input
                        type="number"
                        className="input-field text-lg py-3"
                        placeholder={`Entrez la valeur${question.unité ? ` en ${question.unité}` : ''}`}
                        value={responses[question._id] || ''}
                        onChange={(e) => handleResponse(question._id, e.target.value)}
                        min={question.validation?.min}
                        max={question.validation?.max}
                      />
                      {question.unité && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 font-medium">{question.unité}</span>
                        </div>
                      )}
                    </div>

                    {question.validation && (
                      <p className="text-xs text-gray-500 mt-1">
                        Valeur entre {question.validation.min} et {question.validation.max}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center mt-8 max-w-2xl mx-auto">
              <button
                onClick={prevStep}
                disabled={currentStep === 0}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                ← Précédent
              </button>

              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">
                  {currentStep + 1} / {categories.length}
                </div>
                <div className="text-xs text-gray-400">
                  Sauvegarde automatique
                </div>
              </div>

              <button
                onClick={nextStep}
                disabled={isSubmitting}
                className="btn-primary px-6 py-3 relative"
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Calcul...
                  </div>
                ) : (
                  currentStep === categories.length - 1 ? 'Calculer mon bilan' : 'Suivant →'
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
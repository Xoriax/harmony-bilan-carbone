'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function NouveauBilanPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    type: 'association',
    nom: '',
    periode: new Date().getFullYear().toString(),
    participants: ''
  })

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const bilanData = {
        contexte: {
          type: formData.type,
          nom: formData.nom || `Bilan ${formData.type} ${formData.periode}`,
          periode: formData.periode,
          participants: formData.participants ? parseInt(formData.participants) : (formData.type === 'individuel' ? 1 : undefined)
        }
      }

      localStorage.setItem('current_bilan', JSON.stringify(bilanData))
      
      window.location.href = '/questionnaire-interactif'
      
    } catch (error) {
      console.error('Erreur lors de la création du bilan:', error)
      alert('Erreur lors de la création du bilan')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Accès non autorisé
          </h1>
          <p className="text-gray-600 mb-6">
            Vous devez être connecté pour créer un bilan.
          </p>
          <Link href="/auth/login" className="btn-primary">
            Se connecter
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
            <Link href="/tableau-de-bord" className="text-gray-600 hover:text-gray-900">
              ← Retour au tableau de bord
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Nouveau bilan carbone
          </h1>
          <p className="text-gray-600">
            Configurez votre nouveau bilan carbone en quelques étapes
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de bilan *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="input-field"
                required
              >
                <option value="association">Bilan association</option>
                <option value="evenement">Bilan événement</option>
                <option value="individuel">Bilan individuel</option>
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Choisissez le type de bilan que vous souhaitez réaliser
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du bilan
              </label>
              <input
                type="text"
                value={formData.nom}
                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                placeholder={`Ex: Bilan ${formData.type} ${formData.periode}`}
                className="input-field"
              />
              <p className="text-sm text-gray-500 mt-1">
                Laissez vide pour générer automatiquement
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Période *
              </label>
              <select
                value={formData.periode}
                onChange={(e) => setFormData({...formData, periode: e.target.value})}
                className="input-field"
                required
              >
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Sélectionnez l'année de référence pour votre bilan
              </p>
            </div>

            {(formData.type === 'evenement' || formData.type === 'association') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre de participants
                </label>
                <input
                  type="number"
                  value={formData.participants}
                  onChange={(e) => setFormData({...formData, participants: e.target.value})}
                  placeholder="Ex: 50"
                  min="1"
                  className="input-field"
                />
                <p className="text-sm text-gray-500 mt-1">
                  {formData.type === 'evenement' 
                    ? 'Nombre de participants à l\'événement'
                    : 'Nombre de membres actifs de l\'association'
                  }
                </p>
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">
                📋 Prochaines étapes
              </h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Questionnaire par catégories (15-20 min)</li>
                <li>• Calcul automatique de votre empreinte carbone</li>
                <li>• Recommandations personnalisées</li>
                <li>• Export et partage des résultats</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <Link
                href="/tableau-de-bord"
                className="btn-secondary flex-1 text-center"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 relative"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Création...
                  </div>
                ) : (
                  'Commencer le questionnaire'
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Vos réponses sont automatiquement sauvegardées pendant le questionnaire
          </p>
        </div>
      </main>
    </div>
  )
}
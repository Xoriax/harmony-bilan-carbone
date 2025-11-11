'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Bilan {
  id: string
  userId: string
  dateCreation: string
  type: string
  periode: string
  participants: number
  statut: string
  nom?: string
  results?: {
    totalKgCO2e: number
    parCatégorie: Record<string, number>
  }
}

export default function MesBilansPage() {
  const [user, setUser] = useState<any>(null)
  const [bilans, setBilans] = useState<Bilan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData) {
      setUser(JSON.parse(userData))
      
      const userBilans = JSON.parse(localStorage.getItem('user_bilans') || '[]')
      const currentUserId = JSON.parse(userData).id || JSON.parse(userData).email
      
      const userSpecificBilans = userBilans.filter((bilan: any) => 
        bilan.userId === currentUserId
      )
      
      userSpecificBilans.sort((a: any, b: any) => 
        new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
      )
      
      setBilans(userSpecificBilans)
    }
    setLoading(false)
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'association': 'Association',
      'evenement': 'Événement',
      'événement': 'Événement',
      'individuel': 'Individuel'
    }
    return types[type] || type
  }

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'terminé':
        return 'bg-green-100 text-green-800'
      case 'en_cours':
        return 'bg-yellow-100 text-yellow-800'
      case 'brouillon':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
            Vous devez être connecté pour voir vos bilans.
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
            <nav className="flex items-center space-x-6">
              <Link href="/tableau-de-bord" className="text-gray-600 hover:text-harmony-600">
                Tableau de bord
              </Link>
              <span className="text-sm text-gray-700">
                {user.nom || user.email}
              </span>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Mes bilans carbone
            </h1>
            <p className="text-gray-600 mt-2">
              Historique et suivi de vos évaluations environnementales
            </p>
          </div>
          <Link href="/nouveau-bilan" className="btn-primary">
            Nouveau bilan
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <div className="text-2xl font-bold text-harmony-600 mb-1">{bilans.length}</div>
            <div className="text-sm text-gray-600">Total bilans</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {bilans.filter(b => b.statut === 'terminé').length}
            </div>
            <div className="text-sm text-gray-600">Terminés</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {bilans.length > 0 
                ? Math.round(bilans.reduce((sum, bilan) => sum + (bilan.results?.totalKgCO2e || 0), 0))
                : 0
              } kg
            </div>
            <div className="text-sm text-gray-600">CO₂ total</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {bilans.length > 0 
                ? Math.round(bilans.reduce((sum, bilan) => sum + (bilan.results?.totalKgCO2e || 0), 0) / bilans.length)
                : 0
              } kg
            </div>
            <div className="text-sm text-gray-600">Moyenne</div>
          </div>
        </div>

        {bilans.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Aucun bilan réalisé
            </h3>
            <p className="text-gray-600 mb-6">
              Commencez par créer votre premier bilan carbone pour suivre votre impact environnemental.
            </p>
            <Link href="/nouveau-bilan" className="btn-primary inline-block">
              Créer mon premier bilan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bilans.map((bilan) => (
              <div key={bilan.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {bilan.nom || `Bilan ${getTypeLabel(bilan.type)} - ${bilan.periode}`}
                      </h3>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getTypeLabel(bilan.type)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatutColor(bilan.statut)}`}>
                        {bilan.statut === 'terminé' ? 'Terminé' : bilan.statut}
                      </span>
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                      <span>📅 {formatDate(bilan.dateCreation)}</span>
                      <span>👥 {bilan.participants || 1} participant(s)</span>
                      {bilan.results && (
                        <span className="font-medium text-green-600">
                          🌱 {bilan.results.totalKgCO2e} kg CO₂e
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {bilan.statut === 'terminé' && bilan.results && (
                      <button
                        onClick={() => {
                          localStorage.setItem('bilan_results', JSON.stringify(bilan.results))
                          window.location.href = '/resultats-bilan'
                        }}
                        className="btn-secondary text-sm"
                      >
                        Voir les résultats
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm('Êtes-vous sûr de vouloir supprimer ce bilan ?')) {
                          const updatedBilans = bilans.filter(b => b.id !== bilan.id)
                          setBilans(updatedBilans)
                          const allBilans = JSON.parse(localStorage.getItem('user_bilans') || '[]')
                          const filteredBilans = allBilans.filter((b: any) => b.id !== bilan.id)
                          localStorage.setItem('user_bilans', JSON.stringify(filteredBilans))
                        }
                      }}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
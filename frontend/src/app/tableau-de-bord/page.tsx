'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [bilans, setBilans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData && userData !== 'undefined') {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        
        const userBilans = JSON.parse(localStorage.getItem('user_bilans') || '[]')
        const currentUserId = parsedUser.id || parsedUser._id || parsedUser.email
      
        const userSpecificBilans = userBilans.filter((bilan: any) => 
          bilan.userId === currentUserId
        )
        
        setBilans(userSpecificBilans)
      } catch (error) {
        console.error('Erreur lors du chargement des données utilisateur:', error)
        localStorage.removeItem('harmony_user')
        localStorage.removeItem('harmony_token')
      }
    }
    setLoading(false)
  }, [])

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
            Vous devez être connecté pour accéder au tableau de bord.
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
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Bonjour, {user.nom || user.email}
              </span>
              {user.role === 'admin' && (
                <Link 
                  href="/admin" 
                  className="bg-red-600 text-white px-3 py-1 rounded-md text-sm hover:bg-red-700 transition-colors"
                >
                  Administration
                </Link>
              )}
              <button
                onClick={() => {
                  localStorage.removeItem('harmony_token')
                  localStorage.removeItem('harmony_user')
                  window.location.href = '/'
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Tableau de bord
          </h1>
          <p className="text-gray-600 mt-2">
            Gérez vos bilans carbone et suivez vos progrès environnementaux
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="text-center">
              <div className="text-3xl font-bold text-harmony-600 mb-2">{bilans.length}</div>
              <div className="text-gray-600">Bilans réalisés</div>
            </div>
          </div>
          <div className="card">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {bilans.length > 0 
                  ? `${Math.round(bilans.reduce((sum: number, bilan: any) => sum + (bilan.results?.totalKgCO2e || 0), 0))} kg`
                  : '-'
                }
              </div>
              <div className="text-gray-600">Empreinte totale</div>
            </div>
          </div>
          <div className="card">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {bilans.length > 0 
                  ? `${Math.round(bilans.reduce((sum: number, bilan: any) => sum + (bilan.results?.totalKgCO2e || 0), 0) * 0.15)} kg`
                  : '-'
                }
              </div>
              <div className="text-gray-600">Réduction potentielle</div>
            </div>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${user.role === 'admin' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-6 mb-8`}>
          <div className="card hover:shadow-lg transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Nouveau bilan carbone
              </h3>
              <p className="text-gray-600 mb-4">
                Créez un nouveau bilan pour votre association ou un événement spécifique
              </p>
              <Link href="/nouveau-bilan" className="btn-primary w-full block text-center">
                Commencer un bilan
              </Link>
            </div>
          </div>

          <div className="card hover:shadow-lg transition-shadow">
            <div className="text-center">
              <div className="text-4xl mb-4">📈</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Voir mes bilans
              </h3>
              <p className="text-gray-600 mb-4">
                Consultez l'historique de vos bilans carbone et suivez vos progrès
              </p>
              <Link href="/mes-bilans" className="btn-secondary w-full block text-center">
                Mes bilans
              </Link>
            </div>
          </div>

          {user.role === 'admin' && (
            <div className="card hover:shadow-lg transition-shadow border-2 border-red-200">
              <div className="text-center">
                <div className="text-4xl mb-4">⚙️</div>
                <h3 className="text-xl font-semibold text-red-900 mb-2">
                  Administration
                </h3>
                <p className="text-gray-600 mb-4">
                  Gérez les utilisateurs, les permissions et consultez les statistiques
                </p>
                <Link href="/admin" className="bg-red-600 text-white hover:bg-red-700 font-semibold py-2 px-4 rounded-lg transition-colors w-full block text-center">
                  Panneau d'admin
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-harmony-600 to-green-600 rounded-xl p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">
            Bienvenue sur Harmony ! 🌱
          </h2>
          <p className="text-harmony-100 mb-6 max-w-2xl mx-auto">
            Vous avez rejoint la communauté des associations engagées pour l'environnement. 
            Commencez dès maintenant votre premier bilan carbone pour mesurer et réduire 
            votre impact environnemental.
          </p>
          <Link href="/guide" className="bg-white text-harmony-600 hover:bg-gray-50 font-semibold py-3 px-6 rounded-lg transition-colors inline-block">
            Découvrir le guide
          </Link>
        </div>
      </main>
    </div>
  )
}
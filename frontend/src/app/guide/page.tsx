'use client'

import Link from 'next/link'

export default function GuidePage() {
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
              <Link href="/tableau-de-bord" className="text-sm text-gray-500 hover:text-gray-700">
                Retour au tableau de bord
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              🌱 Guide de Démarrage Harmony
            </h1>
            <p className="text-gray-600 text-lg">
              Bienvenue ! Découvrez comment utiliser Harmony pour réaliser le bilan carbone de votre association.
            </p>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">🚀 Premiers pas</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gradient-to-br from-harmony-50 to-green-50 p-6 rounded-lg">
                <div className="text-2xl mb-3">📊</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">1. Créer votre premier bilan</h3>
                <p className="text-gray-600 mb-4">
                  Commencez par créer un nouveau bilan carbone pour votre association. 
                  Le processus est simple et intuitif !
                </p>
                <Link href="/nouveau-bilan" className="btn-primary inline-block">
                  Créer un bilan
                </Link>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg">
                <div className="text-2xl mb-3">❓</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">2. Répondre au questionnaire</h3>
                <p className="text-gray-600 mb-4">
                  Répondez aux questions sur votre consommation énergétique, 
                  vos transports, et vos activités.
                </p>
                <Link href="/questionnaire" className="btn-secondary inline-block">
                  Voir le questionnaire
                </Link>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 mb-4">📋 Étapes du bilan carbone</h2>
            
            <div className="space-y-6 mb-8">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-harmony-600 text-white rounded-full flex items-center justify-center font-semibold">
                  1
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Définir le contexte</h4>
                  <p className="text-gray-600">
                    Précisez si c'est un bilan pour votre association complète ou un événement spécifique. 
                    Indiquez la période concernée (année, trimestre, etc).
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-harmony-600 text-white rounded-full flex items-center justify-center font-semibold">
                  2
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Répondre aux questions</h4>
                  <p className="text-gray-600">
                    Parcourez les différentes catégories : énergie, transport, déchets, numérique. 
                    Les questions sont adaptées aux associations.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-harmony-600 text-white rounded-full flex items-center justify-center font-semibold">
                  3
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Consulter les résultats</h4>
                  <p className="text-gray-600">
                    Visualisez votre empreinte carbone avec des graphiques détaillés et 
                    obtenez des recommandations personnalisées.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-harmony-600 text-white rounded-full flex items-center justify-center font-semibold">
                  4
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">Passer à l'action</h4>
                  <p className="text-gray-600">
                    Mettez en place les actions recommandées et suivez vos progrès 
                    avec des bilans réguliers.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 mb-4">💡 Conseils utiles</h2>
            
            <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-amber-700">
                    <strong>Astuce :</strong> Préparez vos factures d'énergie et vos données de transport 
                    avant de commencer votre bilan pour un calcul plus précis.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">✅ À faire</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Rassembler les factures énergétiques</li>
                  <li>• Noter les kilomètres parcourus</li>
                  <li>• Estimer le nombre de participants/employés</li>
                  <li>• Prendre des photos des équipements</li>
                </ul>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-900 mb-2">❌ À éviter</h4>
                <ul className="text-sm text-red-800 space-y-1">
                  <li>• Faire des estimations trop approximatives</li>
                  <li>• Oublier les déplacements bénévoles</li>
                  <li>• Négliger les équipements numériques</li>
                  <li>• Reporter le bilan indéfiniment</li>
                </ul>
              </div>
            </div>

            <h2 className="text-2xl font-semibold text-gray-900 mb-4">🎯 Objectifs et impact</h2>
            <p className="text-gray-600 mb-4">
              En réalisant votre bilan carbone avec Harmony, vous contribuez à :
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-2 mb-8">
              <li>Mesurer précisément l'impact environnemental de votre association</li>
              <li>Identifier les postes d'émissions les plus importants</li>
              <li>Mettre en place des actions concrètes de réduction</li>
              <li>Sensibiliser vos membres et bénévoles aux enjeux climatiques</li>
              <li>Rejoindre la communauté des associations éco-responsables</li>
            </ul>

            <div className="bg-gradient-to-r from-harmony-600 to-green-600 text-white p-6 rounded-lg text-center">
              <h3 className="text-xl font-semibold mb-2">Prêt à commencer ? 🚀</h3>
              <p className="mb-4">
                Lancez-vous dans votre premier bilan carbone et découvrez l'impact environnemental de votre association !
              </p>
              <div className="space-x-4">
                <Link href="/nouveau-bilan" className="bg-white text-harmony-600 hover:bg-gray-100 font-semibold py-2 px-6 rounded-lg transition-colors inline-block">
                  Créer mon premier bilan
                </Link>
                <Link href="/tableau-de-bord" className="bg-harmony-500 hover:bg-harmony-400 text-white font-semibold py-2 px-6 rounded-lg transition-colors inline-block">
                  Retour au tableau de bord
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
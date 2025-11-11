'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface BilanResults {
  totalKgCO2e: number
  parCatégorie: Record<string, number>
  recommandations: string[]
}

const printStyles = `
  @media print {
    @page {
      size: A4;
      margin: 1cm;
    }
    
    body {
      -webkit-print-color-adjust: exact !important;
      color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    
    .no-print {
      display: none !important;
    }
    
    .print-container {
      max-width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: white !important;
    }
    
    .print-header {
      text-align: center;
      margin-bottom: 20px;
      border-bottom: 2px solid #059669;
      padding-bottom: 10px;
    }
    
    .print-title {
      font-size: 24px !important;
      font-weight: bold;
      color: #059669 !important;
      margin: 0 !important;
    }
    
    .print-subtitle {
      font-size: 12px !important;
      color: #666 !important;
      margin: 5px 0 0 0 !important;
    }
    
    .print-main-result {
      text-align: center;
      background: #f0fdf4 !important;
      border: 2px solid #059669 !important;
      border-radius: 10px;
      padding: 15px;
      margin: 15px 0;
    }
    
    .print-co2-value {
      font-size: 36px !important;
      font-weight: bold;
      color: #059669 !important;
      margin: 0 !important;
    }
    
    .print-co2-label {
      font-size: 14px !important;
      color: #666 !important;
      margin: 5px 0 !important;
    }
    
    .print-sections {
      display: flex;
      justify-content: space-between;
      margin-top: 20px;
      gap: 15px;
    }
    
    .print-section {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 12px;
    }
    
    .print-section-title {
      font-size: 14px !important;
      font-weight: bold;
      color: #374151 !important;
      margin: 0 0 10px 0 !important;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 5px;
    }
    
    .print-category-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
      font-size: 11px;
    }
    
    .print-category-bar {
      width: 60px;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
      margin: 0 8px;
    }
    
    .print-category-fill {
      height: 100%;
      border-radius: 4px;
    }
    
    .print-recommendation {
      display: flex;
      align-items: flex-start;
      margin: 6px 0;
      font-size: 11px;
      line-height: 1.3;
    }
    
    .print-recommendation-number {
      background: #059669;
      color: white;
      border-radius: 50%;
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: bold;
      margin-right: 8px;
      flex-shrink: 0;
    }
    
    .print-context {
      margin-top: 15px;
      display: flex;
      justify-content: space-around;
      text-align: center;
      font-size: 10px;
      border-top: 1px solid #e5e7eb;
      padding-top: 10px;
    }
    
    .print-context-item {
      flex: 1;
    }
    
    .print-context-value {
      font-size: 16px;
      font-weight: bold;
      color: #059669;
    }
    
    .print-footer {
      margin-top: 15px;
      font-size: 9px;
      color: #666;
      text-align: center;
      border-top: 1px solid #e5e7eb;
      padding-top: 8px;
    }
  }
`

export default function ResultatsBilanPage() {
  const [results, setResults] = useState<BilanResults | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData) {
      setUser(JSON.parse(userData))
    }

    const resultsData = localStorage.getItem('bilan_results')
    if (resultsData) {
      setResults(JSON.parse(resultsData))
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
            Vous devez être connecté pour voir les résultats.
          </p>
          <Link href="/auth/login" className="btn-primary">
            Se connecter
          </Link>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Aucun résultat trouvé
          </h1>
          <p className="text-gray-600 mb-6">
            Vous devez d'abord compléter un questionnaire.
          </p>
          <Link href="/tableau-de-bord" className="btn-primary">
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    )
  }

  const getEmissionLevel = (kg: number) => {
    if (kg < 500) return { level: 'Faible', color: 'text-green-600', bg: 'bg-green-100' }
    if (kg < 1500) return { level: 'Modéré', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    return { level: 'Élevé', color: 'text-red-600', bg: 'bg-red-100' }
  }

  const emissionLevel = getEmissionLevel(results.totalKgCO2e)

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: printStyles }} />
      
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200 no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-harmony-600 to-green-600 rounded-lg"></div>
                <span className="text-xl font-bold text-gray-900">Harmony</span>
              </Link>
              <nav className="hidden md:flex space-x-6">
                <Link href="/tableau-de-bord" className="text-gray-600 hover:text-harmony-600">
                  Tableau de bord
                </Link>
              </nav>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 print-container">
        <div className="no-print">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-harmony-600 to-green-600 rounded-full flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Votre Bilan Carbone
            </h1>
            <p className="text-xl text-gray-600">
              Résultats de votre évaluation environnementale
            </p>
          </div>

          <div className="card mb-8 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-harmony-600 to-green-600 mb-6">
              <span className="text-3xl text-white font-bold">🌱</span>
            </div>
            <h2 className="text-5xl font-bold text-gray-900 mb-2">
              {results.totalKgCO2e.toLocaleString()} kg
            </h2>
            <p className="text-2xl text-gray-600 mb-4">
              CO₂ équivalent par an
            </p>
            <div className={`inline-flex items-center px-4 py-2 rounded-full ${emissionLevel.bg} ${emissionLevel.color} font-medium`}>
              Niveau d'émission : {emissionLevel.level}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div className="card">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Répartition par catégorie
              </h3>
              <div className="space-y-4">
                {Object.entries(results.parCatégorie).map(([categorie, emissions]) => {
                  const percentage = Math.round((emissions / results.totalKgCO2e) * 100)
                  const colors = {
                    'Énergie': 'bg-yellow-500',
                    'Transport': 'bg-blue-500',
                    'Alimentation': 'bg-green-500'
                  }
                  
                  return (
                    <div key={categorie} className="relative">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{categorie}</span>
                        <span className="text-sm text-gray-600">
                          {emissions} kg CO₂e ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${colors[categorie as keyof typeof colors] || 'bg-gray-500'} transition-all duration-1000`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="card">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">
                Recommandations
              </h3>
              <div className="space-y-4">
                {results.recommandations.map((recommandation, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                    <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{index + 1}</span>
                    </div>
                    <p className="text-gray-800">{recommandation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card mt-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              Mise en perspective
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">2,3 t</div>
                <div className="text-sm text-gray-600">Objectif mondial par personne/an pour limiter le réchauffement à 1,5°C</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-3xl font-bold text-orange-600 mb-2">9,9 t</div>
                <div className="text-sm text-gray-600">Moyenne française par personne/an</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">{(results.totalKgCO2e / 1000).toFixed(1)} t</div>
                <div className="text-sm text-gray-600">Votre empreinte carbone</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 no-print">
          <Link 
            href="/tableau-de-bord" 
            className="btn-secondary text-center"
          >
            Retour au tableau de bord
          </Link>
          <Link 
            href="/nouveau-bilan" 
            className="btn-primary text-center"
          >
            Refaire un bilan
          </Link>
          <button 
            onClick={() => {
              setTimeout(() => {
                window.print()
              }, 100)
            }} 
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            📄 Imprimer (1 page)
          </button>
        </div>

        <div className="mt-12 p-6 bg-gray-100 rounded-lg no-print">
          <h4 className="font-bold text-gray-900 mb-2">Note méthodologique</h4>
          <p className="text-sm text-gray-600">
            Ce bilan carbone a été calculé selon les dernières données disponibles des facteurs d'émission de l'ADEME. 
            Les résultats sont exprimés en équivalent CO₂ (CO₂e) et incluent les principaux gaz à effet de serre.
            Les estimations peuvent varier selon les spécificités de votre organisation et les données saisies.
          </p>
        </div>

        <div className="hidden print:block">
          <div className="print-header">
            <h1 className="print-title">🌱 Harmony - Bilan Carbone</h1>
            <p className="print-subtitle">
              Évaluation réalisée le {new Date().toLocaleDateString('fr-FR')} par {user.nom || user.email}
            </p>
          </div>

          <div className="print-main-result">
            <div className="print-co2-value">{results.totalKgCO2e.toLocaleString()} kg</div>
            <div className="print-co2-label">CO₂ équivalent par an</div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-2 ${emissionLevel.bg} ${emissionLevel.color}`}>
              Niveau : {emissionLevel.level}
            </div>
          </div>

          <div className="print-sections">
            <div className="print-section">
              <h3 className="print-section-title">📊 Répartition par catégorie</h3>
              {Object.entries(results.parCatégorie).map(([categorie, emissions]) => {
                const percentage = Math.round((emissions / results.totalKgCO2e) * 100)
                const colors = {
                  'Énergie': '#f59e0b',
                  'Transport': '#3b82f6',
                  'Alimentation': '#10b981'
                }
                
                return (
                  <div key={categorie} className="print-category-item">
                    <span className="font-medium">{categorie}</span>
                    <div className="print-category-bar">
                      <div
                        className="print-category-fill"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: colors[categorie as keyof typeof colors] || '#6b7280'
                        }}
                      ></div>
                    </div>
                    <span>{emissions} kg ({percentage}%)</span>
                  </div>
                )
              })}
            </div>

            <div className="print-section">
              <h3 className="print-section-title">💡 Recommandations</h3>
              {results.recommandations.map((recommandation, index) => (
                <div key={index} className="print-recommendation">
                  <div className="print-recommendation-number">{index + 1}</div>
                  <span>{recommandation}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="print-context">
            <div className="print-context-item">
              <div className="print-context-value">2,3 t</div>
              <div>Objectif mondial 1,5°C</div>
            </div>
            <div className="print-context-item">
              <div className="print-context-value">9,9 t</div>
              <div>Moyenne française</div>
            </div>
            <div className="print-context-value" style={{color: results.totalKgCO2e/1000 <= 2.3 ? '#10b981' : results.totalKgCO2e/1000 <= 9.9 ? '#f59e0b' : '#ef4444'}}>
              <div className="print-context-value">{(results.totalKgCO2e / 1000).toFixed(1)} t</div>
              <div>Votre empreinte</div>
            </div>
          </div>

          <div className="print-footer">
            <p>
              <strong>Harmony Association</strong> - Calculé selon les facteurs d'émission ADEME - 
              Les résultats sont exprimés en équivalent CO₂ (CO₂e)
            </p>
          </div>
        </div>
      </main>
      </div>
    </>
  )
}
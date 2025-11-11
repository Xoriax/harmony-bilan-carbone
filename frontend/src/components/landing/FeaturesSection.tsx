export default function FeaturesSection() {
  const features = [
    {
      icon: '🌱',
      title: 'Bilan carbone simplifié',
      description: 'Un questionnaire intuitif qui vous guide étape par étape pour calculer précisément l\'empreinte carbone de votre association.'
    },
    {
      icon: '📊',
      title: 'Analyse détaillée',
      description: 'Visualisez vos émissions par catégorie avec des graphiques clairs et des comparaisons avec les moyennes du secteur.'
    },
    {
      icon: '💡',
      title: 'Recommandations personnalisées',
      description: 'Recevez des conseils concrets et adaptés à votre structure pour réduire efficacement votre impact environnemental.'
    },
    {
      icon: '📈',
      title: 'Suivi dans le temps',
      description: 'Mesurez vos progrès et l\'évolution de votre empreinte carbone grâce à un historique complet de vos bilans.'
    },
    {
      icon: '🔒',
      title: 'Données sécurisées',
      description: 'Vos données sont protégées et confidentielles. Vous gardez le contrôle total sur vos informations.'
    },
    {
      icon: '📋',
      title: 'Exports et partage',
      description: 'Exportez vos résultats en PDF ou CSV et partagez facilement vos progrès avec vos partenaires.'
    }
  ]

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="section-title">
            Tout ce dont vous avez besoin pour votre transition écologique
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Harmony vous propose une solution complète et accessible pour mesurer, 
            comprendre et réduire l'impact environnemental de votre association.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
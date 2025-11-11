export default function HowItWorksSection() {
  const steps = [
    {
      number: '01',
      title: 'Accès à la plateforme',
      description: 'Connectez-vous à votre compte ou commencez directement un bilan carbone.',
      icon: '🔑'
    },
    {
      number: '02',
      title: 'Répondez au questionnaire',
      description: 'Parcourez les 6 catégories et répondez aux questions sur vos activités et consommations.',
      icon: '❓'
    },
    {
      number: '03',
      title: 'Obtenez vos résultats',
      description: 'Découvrez votre empreinte carbone calculée automatiquement avec des analyses détaillées.',
      icon: '📊'
    },
    {
      number: '04',
      title: 'Passez à l\'action',
      description: 'Suivez nos recommandations personnalisées pour réduire votre impact environnemental.',
      icon: '🎯'
    }
  ]

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="section-title">
            Comment ça marche ?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Un processus simple en 4 étapes pour obtenir votre bilan carbone 
            et commencer votre transition écologique.
          </p>
        </div>

        <div className="relative">
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-harmony-200 via-harmony-400 to-green-400 transform -translate-y-1/2"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="card text-center hover:shadow-lg transition-shadow duration-300">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-harmony-600 to-green-600 text-white font-bold text-xl rounded-full mb-6 mx-auto relative z-10">
                    {step.number}
                  </div>
                  
                  <div className="text-4xl mb-4">{step.icon}</div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {index < steps.length - 1 && (
                  <div className="hidden md:block lg:hidden absolute top-1/2 -right-4 transform -translate-y-1/2 text-harmony-400">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
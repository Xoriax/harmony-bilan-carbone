import Link from 'next/link'

export default function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-r from-harmony-600 to-green-600">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="text-white">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Prêt à calculer l'empreinte carbone de votre association ?
          </h2>
          <p className="text-xl text-harmony-100 mb-8 max-w-2xl mx-auto">
            Rejoignez les associations qui s'engagent pour l'environnement. 
            Commencez votre bilan carbone dès aujourd'hui, c'est gratuit !
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/nouveau-bilan"
              className="bg-white text-harmony-600 hover:bg-gray-50 font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Commencer un bilan carbone
            </Link>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 text-white">
          <div className="text-center">
            <div className="text-3xl font-bold mb-2">2025</div>
            <div className="text-harmony-100">Année de lancement</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold mb-2">Open Source</div>
            <div className="text-harmony-100">Transparence totale</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold mb-2">RGPD</div>
            <div className="text-harmony-100">Données protégées</div>
          </div>
        </div>
      </div>
    </section>
  )
}
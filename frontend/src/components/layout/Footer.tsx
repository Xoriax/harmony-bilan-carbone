export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-harmony-600 to-green-600 rounded-lg"></div>
              <span className="text-xl font-bold">Harmony</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Accompagnons ensemble les associations dans leur transition écologique 
              grâce à des outils simples et accessibles pour mesurer et réduire leur empreinte carbone.
            </p>
            <div className="text-sm text-gray-500">
              © 2025 Association Harmony. Tous droits réservés.
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Liens utiles</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="/nouveau-bilan" className="hover:text-white transition-colors">Créer un bilan</a></li>
              <li><a href="/tableau-de-bord" className="hover:text-white transition-colors">Tableau de bord</a></li>
              <li><a href="/auth/login" className="hover:text-white transition-colors">Se connecter</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="/aide" className="hover:text-white transition-colors">Centre d'aide</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
              <li><a href="/mentions-legales" className="hover:text-white transition-colors">Mentions légales</a></li>
              <li><a href="/politique-confidentialite" className="hover:text-white transition-colors">Confidentialité</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <div className="text-sm text-gray-400">
            Fait avec ❤️ par l'équipe Harmony
          </div>
          <div className="mt-4 sm:mt-0 text-sm text-gray-400">
            Open source • Version 1.0.0
          </div>
        </div>
      </div>
    </footer>
  )
}
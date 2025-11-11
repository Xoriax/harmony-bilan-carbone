import { Router } from 'express'
const router = Router()

router.get('/categories', async (req, res) => {
  try {
    const categories = [
      {
        _id: '1',
        nom: 'Énergie',
        description: 'Consommation énergétique de votre association',
        ordre: 1,
        icone: '',
        couleur: '#f59e0b',
        questions: [
          {
            _id: '1-1',
            libellé: 'Consommation électrique annuelle',
            aide: 'Indiquez votre consommation en kWh',
            type: 'numérique',
            unité: 'kWh',
            obligatoire: true,
            validation: { min: 0, max: 100000 }
          }
        ]
      },
      {
        _id: '2',
        nom: 'Transport',
        description: 'Déplacements liés à votre activité',
        ordre: 2,
        icone: '',
        couleur: '#3b82f6',
        questions: [
          {
            _id: '2-1',
            libellé: 'Kilomètres parcourus en voiture',
            aide: 'Estimation annuelle',
            type: 'numérique',
            unité: 'km',
            obligatoire: true,
            validation: { min: 0, max: 50000 }
          }
        ]
      }
    ]
    
    res.json(categories)
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

export default router

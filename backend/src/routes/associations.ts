import { Router } from 'express'
import { TypeAssociation } from '../models/TypeAssociation'
const router = Router()

router.get('/', async (req, res) => {
  try {
    res.json({ message: 'Route associations non implémentée' })
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

router.get('/types', async (req, res) => {
  try {
    const types = await TypeAssociation.find({ statut: 'actif' })
      .select('nom description couleur icone')
      .sort({ nom: 1 })

    res.json({
      success: true,
      data: types
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des types:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des types d\'associations'
    })
  }
})

export default router

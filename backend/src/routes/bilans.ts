import { Router } from 'express'
const router = Router()

router.get('/', async (req, res) => {
  try {
    res.json({ message: 'Route bilans non implémentée' })
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

export default router

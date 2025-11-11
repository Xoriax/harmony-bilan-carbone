import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { Association } from '../models/Association'
import { Bilan } from '../models/Bilan'
import { TypeAssociation } from '../models/TypeAssociation'
import { authenticateToken, requireAdmin, requirePermission } from '../middlewares/auth'

const router = Router()

router.use(authenticateToken)
router.use(requireAdmin)

router.get('/stats', requirePermission('view_stats'), async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalBilans,
      usersActifs,
      bilansMoisDernier
    ] = await Promise.all([
      Association.countDocuments({}),
      Association.countDocuments({ role: 'admin' }),
      Bilan.countDocuments({}),
      Association.countDocuments({ 
        derniereConnexion: { 
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
        } 
      }),
      Bilan.countDocuments({
        createdAt: {
          $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        }
      })
    ])
    
    res.json({
      totalUsers,
      totalAdmins,
      totalBilans,
      usersActifs,
      bilansMoisDernier,
      evolution: {
        users: totalUsers > 0 ? 5.2 : 0,
        bilans: bilansMoisDernier > 0 ? 12.3 : 0
      }
    })
  } catch (error) {
    console.error('Erreur stats admin:', error)
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

router.get('/users', requirePermission('read_users'), async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const search = req.query.search as string
    const role = req.query.role as string
    const statut = req.query.statut as string

    let query: any = {}
    
    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }
    
    if (role) query.role = role
    if (statut) query.statut = statut

    const users = await Association.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Association.countDocuments(query)

    res.json({
      users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total
    })
  } catch (error) {
    console.error('Erreur liste users:', error)
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

router.post('/users', requirePermission('create_users'), async (req, res) => {
  try {
    const { email, password, nom, type, role, permissions, emailRefRSE } = req.body

    const existingUser = await Association.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'Cette adresse email est déjà utilisée' })
    }

    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    const newUser = new Association({
      email,
      password: hashedPassword,
      nom,
      type,
      role: role || 'user',
      permissions: permissions || [],
      emailRefRSE,
      statut: 'actif'
    })

    await newUser.save()

    const userResponse = await Association.findById(newUser._id).select('-password')

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: userResponse
    })
  } catch (error) {
    console.error('Erreur création user:', error)
    res.status(500).json({ error: 'Erreur serveur lors de la création' })
  }
})

router.put('/users/:id', requirePermission('update_users'), async (req, res) => {
  try {
    const { id } = req.params
    const { nom, email, type, role, permissions, statut, emailRefRSE } = req.body

    if (!id || id === 'undefined' || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' })
    }

    const user = await Association.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' })
    }

    if (user.id === (req as any).user.id && statut === 'inactif') {
      return res.status(400).json({ message: 'Vous ne pouvez pas désactiver votre propre compte' })
    }

    if (nom !== undefined) user.nom = nom
    if (email !== undefined) user.email = email
    if (type !== undefined) user.type = type
    if (role !== undefined) user.role = role
    if (permissions !== undefined) user.permissions = permissions
    if (statut !== undefined) user.statut = statut
    if (emailRefRSE !== undefined) user.emailRefRSE = emailRefRSE

    await user.save()

    const updatedUser = await Association.findById(id).select('-password')
    res.json({
      message: 'Utilisateur modifié avec succès',
      user: updatedUser
    })
  } catch (error) {
    console.error('Erreur modification user:', error)
    res.status(500).json({ error: 'Erreur serveur lors de la modification' })
  }
})

router.delete('/users/:id', requirePermission('delete_users'), async (req, res) => {
  try {
    const { id } = req.params

    if (!id || id === 'undefined' || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' })
    }

    const user = await Association.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' })
    }

    if (user.id === (req as any).user.id) {
      return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' })
    }

    await Association.findByIdAndDelete(id)

    res.json({ message: 'Utilisateur supprimé avec succès' })
  } catch (error) {
    console.error('Erreur suppression user:', error)
    res.status(500).json({ error: 'Erreur serveur lors de la suppression' })
  }
})

router.post('/users/:id/reset-password', requirePermission('update_users'), async (req, res) => {
  try {
    const { id } = req.params
    const { newPassword } = req.body

    if (!id || id === 'undefined' || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'ID utilisateur invalide' })
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' })
    }

    const user = await Association.findById(id)
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' })
    }

    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds)

    user.password = hashedPassword
    await user.save()

    res.json({ message: 'Mot de passe réinitialisé avec succès' })
  } catch (error) {
    console.error('Erreur reset password:', error)
    res.status(500).json({ error: 'Erreur serveur lors de la réinitialisation' })
  }
})

router.get('/types-association', requirePermission('read_users'), async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', statut = '' } = req.query

    const query: any = {}
    
    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }

    if (statut && ['actif', 'inactif'].includes(statut as string)) {
      query.statut = statut
    }

    const skip = (Number(page) - 1) * Number(limit)
    
    const [types, total] = await Promise.all([
      TypeAssociation.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      TypeAssociation.countDocuments(query)
    ])

    res.json({
      success: true,
      data: {
        types,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    })
  } catch (error) {
    console.error('Erreur lors de la récupération des types:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des types d\'associations'
    })
  }
})

router.post('/types-association', requirePermission('create_users'), async (req: Request, res: Response) => {
  try {
    const { nom, description, couleur, icone } = req.body

    if (!nom || nom.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Le nom du type d\'association est requis'
      })
    }

    if (nom.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Le nom ne peut pas dépasser 100 caractères'
      })
    }

    const existingType = await TypeAssociation.findOne({ nom: { $regex: new RegExp(`^${nom}$`, 'i') } })
    if (existingType) {
      return res.status(400).json({
        success: false,
        message: 'Un type d\'association avec ce nom existe déjà'
      })
    }

    if (couleur && !/^#[0-9A-F]{6}$/i.test(couleur)) {
      return res.status(400).json({
        success: false,
        message: 'La couleur doit être un code hexadécimal valide (ex: #FF0000)'
      })
    }

    const typeData: any = {
      nom: nom.trim(),
      statut: 'actif'
    }

    if (description && description.trim()) {
      typeData.description = description.trim()
    }

    if (couleur) {
      typeData.couleur = couleur
    }

    if (icone && icone.trim()) {
      typeData.icone = icone.trim()
    }

    const nouveauType = new TypeAssociation(typeData)
    await nouveauType.save()

    res.status(201).json({
      success: true,
      message: 'Type d\'association créé avec succès',
      data: nouveauType
    })
  } catch (error: any) {
    console.error('Erreur lors de la création du type:', error)
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Un type d\'association avec ce nom existe déjà'
      })
    }

    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map((err: any) => err.message)
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: validationErrors
      })
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du type d\'association'
    })
  }
})

router.put('/types-association/:id', requirePermission('update_users'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { nom, description, couleur, icone, statut } = req.body

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'ID de type d\'association invalide'
      })
    }

    const type = await TypeAssociation.findById(id)
    if (!type) {
      return res.status(404).json({
        success: false,
        message: 'Type d\'association non trouvé'
      })
    }

    if (nom !== undefined) {
      if (!nom || nom.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Le nom du type d\'association est requis'
        })
      }

      if (nom.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Le nom ne peut pas dépasser 100 caractères'
        })
      }

      const existingType = await TypeAssociation.findOne({ 
        nom: { $regex: new RegExp(`^${nom}$`, 'i') },
        _id: { $ne: id }
      })
      if (existingType) {
        return res.status(400).json({
          success: false,
          message: 'Un type d\'association avec ce nom existe déjà'
        })
      }

      type.nom = nom.trim()
    }

    if (description !== undefined) {
      type.description = description ? description.trim() : undefined
    }

    if (couleur !== undefined) {
      if (couleur && !/^#[0-9A-F]{6}$/i.test(couleur)) {
        return res.status(400).json({
          success: false,
          message: 'La couleur doit être un code hexadécimal valide (ex: #FF0000)'
        })
      }
      type.couleur = couleur || '#3B82F6'
    }

    if (icone !== undefined) {
      type.icone = icone ? icone.trim() : undefined
    }

    if (statut !== undefined && ['actif', 'inactif'].includes(statut)) {
      type.statut = statut
    }

    await type.save()

    res.json({
      success: true,
      message: 'Type d\'association mis à jour avec succès',
      data: type
    })
  } catch (error: any) {
    console.error('Erreur lors de la mise à jour du type:', error)
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Un type d\'association avec ce nom existe déjà'
      })
    }

    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map((err: any) => err.message)
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors: validationErrors
      })
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour du type d\'association'
    })
  }
})

router.delete('/types-association/:id', requirePermission('delete_users'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'ID de type d\'association invalide'
      })
    }

    const type = await TypeAssociation.findById(id)
    if (!type) {
      return res.status(404).json({
        success: false,
        message: 'Type d\'association non trouvé'
      })
    }

    const associationsAvecCeType = await Association.countDocuments({ type: type.nom })
    if (associationsAvecCeType > 0) {
      return res.status(400).json({
        success: false,
        message: `Impossible de supprimer ce type car ${associationsAvecCeType} association(s) l'utilisent encore`
      })
    }

    await TypeAssociation.findByIdAndDelete(id)

    res.json({
      success: true,
      message: 'Type d\'association supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur lors de la suppression du type:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du type d\'association'
    })
  }
})

router.get('/types-association/:id', requirePermission('read_users'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: 'ID de type d\'association invalide'
      })
    }

    const type = await TypeAssociation.findById(id)
    if (!type) {
      return res.status(404).json({
        success: false,
        message: 'Type d\'association non trouvé'
      })
    }

    const nombreAssociations = await Association.countDocuments({ type: type.nom })
    
    const typeAvecStats = {
      ...type.toObject(),
      nombreAssociations
    }

    res.json({
      success: true,
      data: typeAvecStats
    })
  } catch (error) {
    console.error('Erreur lors de la récupération du type:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du type d\'association'
    })
  }
})

export default router

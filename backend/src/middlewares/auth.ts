import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'
import { Association } from '../models/Association'

interface AuthRequest extends Request {
  user?: any
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({ message: 'Token d\'accès requis' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
    const user = await Association.findById(decoded.associationId)

    if (!user) {
      return res.status(401).json({ message: 'Token invalide' })
    }

    if (user.statut !== 'actif') {
      return res.status(403).json({ message: 'Compte désactivé ou suspendu' })
    }

    user.derniereConnexion = new Date()
    await user.save()

    req.user = user
    next()
  } catch (error) {
    return res.status(403).json({ message: 'Token invalide' })
  }
}

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user || !req.user.isAdmin()) {
    return res.status(403).json({ message: 'Accès administrateur requis' })
  }
  next()
}

export const requirePermission = (permission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !req.user.hasPermission(permission)) {
      return res.status(403).json({ 
        message: `Permission '${permission}' requise`,
        userPermissions: req.user?.permissions || []
      })
    }
    next()
  }
}

export const requirePermissions = (permissions: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(403).json({ message: 'Authentification requise' })
    }

    const hasAllPermissions = permissions.every(permission => 
      req.user.hasPermission(permission)
    )

    if (!hasAllPermissions) {
      return res.status(403).json({ 
        message: `Permissions requises: ${permissions.join(', ')}`,
        userPermissions: req.user.permissions || []
      })
    }
    next()
  }
}
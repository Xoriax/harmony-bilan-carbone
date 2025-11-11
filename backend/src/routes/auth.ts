import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Association } from '../models/Association';
import { validationAuth } from '../middlewares/validation';

const router = express.Router();

router.post('/register', (req: Request, res: Response) => {
  res.status(403).json({
    message: 'L\'inscription directe est désactivée. Contactez un administrateur pour créer votre compte.',
    contact: 'admin@harmony-assos.fr'
  });
});

router.post('/login', validationAuth.login, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const association = await Association.findOne({ email }).select('+password');
    if (!association) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const isValidPassword = await bcrypt.compare(password, association.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      {
        associationId: association._id,
        email: association.email,
        role: association.role
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    await Association.findByIdAndUpdate(
      association._id,
      { derniereConnexion: new Date() },
      { new: false }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: association._id,
        email: association.email,
        nom: association.nom,
        type: association.type,
        role: association.role,
        permissions: association.permissions,
        statut: association.statut,
        derniereConnexion: association.derniereConnexion
      }
    });

  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion' });
  }
});

export default router;
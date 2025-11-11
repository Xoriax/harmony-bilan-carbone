import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';

const handleValidationError = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        message: 'Données invalides',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    next();
  };
};

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'L\'adresse email doit être valide',
    'any.required': 'L\'adresse email est requise'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
    'any.required': 'Le mot de passe est requis'
  }),
  nom: Joi.string().required().messages({
    'any.required': 'Le nom de l\'association est requis'
  }),
  type: Joi.string().required().messages({
    'any.required': 'Le type d\'association est requis'
  }),
  emailRefRSE: Joi.string().email().optional().messages({
    'string.email': 'L\'adresse email du référent RSE doit être valide'
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'L\'adresse email doit être valide',
    'any.required': 'L\'adresse email est requise'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Le mot de passe est requis'
  })
});

const createBilanSchema = Joi.object({
  contexte: Joi.object({
    type: Joi.string().valid('association', 'evenement', 'individuel').required(),
    nom: Joi.string().optional(),
    periode: Joi.string().required(),
    participants: Joi.number().integer().min(1).optional()
  }).required(),
  réponses: Joi.object().optional()
});

const updateBilanSchema = Joi.object({
  contexte: Joi.object({
    type: Joi.string().valid('association', 'evenement', 'individuel').optional(),
    nom: Joi.string().optional(),
    periode: Joi.string().optional(),
    participants: Joi.number().integer().min(1).optional()
  }).optional(),
  réponses: Joi.object().optional(),
  statut: Joi.string().valid('brouillon', 'soumis', 'calculé').optional()
});

export const validationAuth = {
  register: handleValidationError(registerSchema),
  login: handleValidationError(loginSchema)
};

export const validationBilan = {
  create: handleValidationError(createBilanSchema),
  update: handleValidationError(updateBilanSchema)
};
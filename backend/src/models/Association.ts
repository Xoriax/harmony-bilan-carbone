import mongoose, { Schema, Document } from 'mongoose'

export interface IAssociation extends Document {
  nom: string
  email: string
  password: string
  type: string
  emailRefRSE?: string
  role: 'admin' | 'user'
  permissions: string[]
  statut: 'actif' | 'inactif' | 'suspendu'
  telephone?: string
  adresse?: string
  codePostal?: string
  ville?: string
  siret?: string
  secteurActivité?: string
  nombreEmployés?: number
  description?: string
  derniereConnexion?: Date
  createdAt: Date
  updatedAt: Date
  isAdmin(): boolean
}

const AssociationSchema: Schema = new Schema({
  nom: {
    type: String,
    required: [true, 'Le nom de l\'association est requis'],
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Veuillez entrer un email valide'
    ]
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
    select: false
  },
  type: {
    type: String,
    required: [true, 'Le type d\'association est requis'],
    trim: true
  },
  emailRefRSE: {
    type: String,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Veuillez entrer un email valide'
    ]
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user',
    required: true
  },
  permissions: [{
    type: String,
    enum: [
      'read_users',
      'create_users', 
      'update_users',
      'delete_users',
      'manage_bilans',
      'view_stats',
      'manage_categories',
      'export_data'
    ]
  }],
  statut: {
    type: String,
    enum: ['actif', 'inactif', 'suspendu'],
    default: 'actif',
    required: true
  },
  derniereConnexion: {
    type: Date
  },
  telephone: {
    type: String,
    match: [/^[0-9+\-\s()]+$/, 'Veuillez entrer un numéro de téléphone valide']
  },
  adresse: {
    type: String,
    maxlength: [200, 'L\'adresse ne peut pas dépasser 200 caractères']
  },
  codePostal: {
    type: String,
    match: [/^[0-9]{5}$/, 'Le code postal doit contenir 5 chiffres']
  },
  ville: {
    type: String,
    maxlength: [100, 'Le nom de la ville ne peut pas dépasser 100 caractères']
  },
  siret: {
    type: String,
    unique: true,
    sparse: true,
    match: [/^[0-9]{14}$/, 'Le SIRET doit contenir 14 chiffres']
  },
  secteurActivité: {
    type: String,
    enum: [
      'Action sociale',
      'Culture et loisirs',
      'Défense de droits et causes',
      'Éducation et formation',
      'Environnement',
      'Santé',
      'Sport',
      'Autre'
    ]
  },
  nombreEmployés: {
    type: Number,
    min: [0, 'Le nombre d\'employés ne peut pas être négatif']
  },
  description: {
    type: String,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  }
}, {
  timestamps: true
})

AssociationSchema.index({ nom: 'text', description: 'text' })
AssociationSchema.index({ email: 1 })
AssociationSchema.index({ role: 1 })
AssociationSchema.index({ statut: 1 })

AssociationSchema.methods.isAdmin = function() {
  return this.role === 'admin'
}

AssociationSchema.methods.hasPermission = function(permission: string) {
  return this.permissions.includes(permission)
}

AssociationSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('role')) {
    if (this.role === 'admin') {
      this.permissions = [
        'read_users',
        'create_users',
        'update_users',
        'delete_users',
        'manage_bilans',
        'view_stats',
        'manage_categories',
        'export_data'
      ]
    } else {
      this.permissions = ['manage_bilans']
    }
  }
  next()
})

const Association = mongoose.model<IAssociation>('Association', AssociationSchema)

export { Association }
export default Association

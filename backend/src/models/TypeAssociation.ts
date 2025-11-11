import { Schema, model, Document } from 'mongoose'

export interface ITypeAssociation extends Document {
  nom: string
  description?: string
  couleur?: string
  icone?: string
  statut: 'actif' | 'inactif'
  nombreAssociations?: number
  createdAt: Date
  updatedAt: Date
}

const TypeAssociationSchema = new Schema<ITypeAssociation>({
  nom: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  couleur: {
    type: String,
    default: '#3B82F6',
    match: /^#[0-9A-F]{6}$/i
  },
  icone: {
    type: String,
    trim: true,
    maxlength: 10
  },
  statut: {
    type: String,
    enum: ['actif', 'inactif'],
    default: 'actif'
  },
  nombreAssociations: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
})

TypeAssociationSchema.index({ nom: 1 })
TypeAssociationSchema.index({ statut: 1 })

TypeAssociationSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('nom')) {
    this.nom = this.nom.trim()
  }
  next()
})

export const TypeAssociation = model<ITypeAssociation>('TypeAssociation', TypeAssociationSchema)
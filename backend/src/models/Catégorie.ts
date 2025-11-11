import mongoose, { Schema, Document } from 'mongoose'

export interface ICatégorie extends Document {
  nom: string
  description?: string
  ordre: number
  icone?: string
  couleur?: string
  createdAt: Date
  updatedAt: Date
}

const CatégorieSchema: Schema = new Schema({
  nom: {
    type: String,
    required: [true, 'Le nom de la catégorie est requis'],
    unique: true,
    trim: true,
    maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  ordre: {
    type: Number,
    required: [true, 'L\'ordre est requis'],
    min: [1, 'L\'ordre doit être supérieur à 0']
  },
  icone: {
    type: String,
    maxlength: [10, 'L\'icône ne peut pas dépasser 10 caractères']
  },
  couleur: {
    type: String,
    match: [/^#[0-9A-F]{6}$/i, 'La couleur doit être au format hexadécimal (#FFFFFF)']
  }
}, {
  timestamps: true
})

CatégorieSchema.index({ ordre: 1 })

export default mongoose.model<ICatégorie>('Catégorie', CatégorieSchema)

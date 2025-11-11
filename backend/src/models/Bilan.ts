import { Schema, model, Document } from 'mongoose'

export interface IBilan extends Document {
  _id: string
  nom: string
  description?: string
  associationId: string
  année: number
  données: Array<{
    questionId: string
    valeur: any
    émissionsCO2: number
  }>
  totalÉmissions: number
  statut: 'brouillon' | 'terminé' | 'validé'
  créeLe: Date
  modifiéLe: Date
  validéLe?: Date
}

const DonnéesBilanSchema = new Schema({
  questionId: {
    type: String,
    required: true
  },
  valeur: {
    type: Schema.Types.Mixed,
    required: true
  },
  émissionsCO2: {
    type: Number,
    required: true,
    default: 0
  }
})

const BilanSchema = new Schema<IBilan>({
  nom: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  associationId: {
    type: String,
    required: true
  },
  année: {
    type: Number,
    required: true,
    min: 2020,
    max: new Date().getFullYear()
  },
  données: [DonnéesBilanSchema],
  totalÉmissions: {
    type: Number,
    required: true,
    default: 0
  },
  statut: {
    type: String,
    required: true,
    enum: ['brouillon', 'terminé', 'validé'],
    default: 'brouillon'
  },
  validéLe: {
    type: Date
  }
}, {
  timestamps: {
    createdAt: 'créeLe',
    updatedAt: 'modifiéLe'
  }
})

BilanSchema.index({ associationId: 1, année: -1 })
BilanSchema.index({ statut: 1 })

export const Bilan = model<IBilan>('Bilan', BilanSchema)

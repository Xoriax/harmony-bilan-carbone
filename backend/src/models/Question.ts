import { Schema, model, Document } from 'mongoose'

export interface IQuestion extends Document {
  _id: string
  libellé: string
  aide?: string
  type: 'numérique' | 'choix_multiple' | 'choix_unique' | 'texte'
  unité?: string
  obligatoire: boolean
  validation?: {
    min?: number
    max?: number
    regex?: string
    options?: string[]
  }
  facteurEmission?: number
  ordre: number
  catégorieId: string
  créeLe: Date
  modifiéLe: Date
}

const QuestionSchema = new Schema<IQuestion>({
  libellé: {
    type: String,
    required: true,
    trim: true
  },
  aide: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['numérique', 'choix_multiple', 'choix_unique', 'texte']
  },
  unité: {
    type: String,
    trim: true
  },
  obligatoire: {
    type: Boolean,
    default: false
  },
  validation: {
    min: Number,
    max: Number,
    regex: String,
    options: [String]
  },
  facteurEmission: {
    type: Number,
    default: 0
  },
  ordre: {
    type: Number,
    required: true
  },
  catégorieId: {
    type: String,
    required: true
  }
}, {
  timestamps: {
    createdAt: 'créeLe',
    updatedAt: 'modifiéLe'
  }
})

QuestionSchema.index({ catégorieId: 1, ordre: 1 })

export const Question = model<IQuestion>('Question', QuestionSchema)

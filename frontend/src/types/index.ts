export interface User {
  _id: string
  id: string
  email: string
  nom: string
  type?: string
  role: 'user' | 'admin'
  permissions?: string[]
  statut?: 'actif' | 'inactif' | 'suspendu'
  emailRefRSE?: string
  derniereConnexion?: Date
  createdAt: Date
  updatedAt: Date
  association?: Association
}

export interface Association {
  _id: string
  nom: string
  email: string
  telephone?: string
  adresse?: string
  codePostal?: string
  ville?: string
  siret?: string
  secteurActivité?: string
  nombreEmployés?: number
  description?: string
  createdAt: Date
  updatedAt: Date
}

export interface Question {
  _id: string
  type: 'numérique' | 'choix_unique' | 'choix_multiple' | 'texte'
  libellé: string
  aide?: string
  obligatoire: boolean
  ordre: number
  unité?: string
  options?: string[]
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
  mappingApiKey: string
  catégorie: string | Catégorie
  createdAt: Date
  updatedAt: Date
}

export interface Catégorie {
  _id: string
  nom: string
  description?: string
  ordre: number
  icone?: string
  couleur?: string
  questions: Question[]
  createdAt: Date
  updatedAt: Date
}

export interface Réponse {
  question: string | Question
  valeur: string | number | string[]
  unité?: string
}

export interface Bilan {
  _id: string
  association: string | Association
  user: string | User
  type: 'association' | 'événement' | 'individuel'
  période: string
  statut: 'brouillon' | 'en_cours' | 'terminé'
  réponses: Réponse[]
  résultats?: {
    totalKgCO2e: number
    parCatégorie: Record<string, number>
    détails: Record<string, any>
  }
  recommandations?: string[]
  dateCalcul?: Date
  createdAt: Date
  updatedAt: Date
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  totalItems: number
  totalPages: number
  currentPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  nom: string
  association?: Partial<Association>
}

export interface AuthResponse {
  user: User
  token: string
  expiresIn: number
}

export interface BilanRequest {
  type: Bilan['type']
  période: string
  réponses: Réponse[]
}

export interface QuestionnaireCategory {
  _id: string
  nom: string
  description?: string
  ordre: number
  icone?: string
  couleur?: string
  questions: Question[]
}

export interface CO2Factor {
  category: string
  subcategory: string
  unit: string
  factor: number
  source: string
}

export interface BilanStats {
  totalBilans: number
  bilansTerminés: number
  empreinteMoyenne: number
  empreinteTotal: number
  réductionPotentielle: number
}

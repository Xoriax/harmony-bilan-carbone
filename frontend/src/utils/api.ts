const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

interface RequestOptions {
  method?: string
  headers?: Record<string, string>
  body?: any
}

class ApiService {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('harmony_token')
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const config: RequestInit = {
      method: options.method || 'GET',
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      },
      ...(options.body && { body: JSON.stringify(options.body) })
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: { email, password }
    })
  }

  async register(userData: any) {
    return this.request('/auth/register', {
      method: 'POST',
      body: userData
    })
  }

  async getBilans() {
    return this.request('/bilans')
  }

  async createBilan(bilanData: any) {
    return this.request('/bilans', {
      method: 'POST',
      body: bilanData
    })
  }

  async getBilan(id: string) {
    return this.request(`/bilans/${id}`)
  }

  async updateBilan(id: string, bilanData: any) {
    return this.request(`/bilans/${id}`, {
      method: 'PUT',
      body: bilanData
    })
  }

  async deleteBilan(id: string) {
    return this.request(`/bilans/${id}`, {
      method: 'DELETE'
    })
  }

  async getCategories() {
    return this.request('/questionnaires/categories')
  }

  async getQuestions(categoryId?: string) {
    const endpoint = categoryId ? `/questionnaires/questions?category=${categoryId}` : '/questionnaires/questions'
    return this.request(endpoint)
  }

  async getAssociations() {
    return this.request('/associations')
  }

  async createAssociation(associationData: any) {
    return this.request('/associations', {
      method: 'POST',
      body: associationData
    })
  }

  async getTypesAssociation() {
    return this.request('/associations/types')
  }

  async getAdminTypesAssociation(params?: any) {
    const query = params ? `?${new URLSearchParams(params).toString()}` : ''
    return this.request(`/admin/types-association${query}`)
  }

  async createTypeAssociation(typeData: any) {
    return this.request('/admin/types-association', {
      method: 'POST',
      body: typeData
    })
  }

  async updateTypeAssociation(id: string, typeData: any) {
    return this.request(`/admin/types-association/${id}`, {
      method: 'PUT',
      body: typeData
    })
  }

  async deleteTypeAssociation(id: string) {
    return this.request(`/admin/types-association/${id}`, {
      method: 'DELETE'
    })
  }

  async getTypeAssociation(id: string) {
    return this.request(`/admin/types-association/${id}`)
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body: data })
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, { method: 'PUT', body: data })
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }
}

export const apiService = new ApiService()
export { ApiService }
export default apiService

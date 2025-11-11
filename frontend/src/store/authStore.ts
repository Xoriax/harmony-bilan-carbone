import { create } from 'zustand'

interface User {
  id: string
  email: string
  nom: string
  role: string
  association?: {
    id: string
    nom: string
  }
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: any) => Promise<boolean>
  logout: () => void
  setUser: (user: User) => void
  setToken: (token: string) => void
  initialize: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true })
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const data = await response.json()
        
        set({
          user: data.user,
          token: data.token,
          isAuthenticated: true,
          isLoading: false,
        })

        localStorage.setItem('harmony_token', data.token)
        localStorage.setItem('harmony_user', JSON.stringify(data.user))
        
        return true
      } else {
        set({ isLoading: false })
        return false
      }
    } catch (error) {
      console.error('Erreur lors de la connexion:', error)
      set({ isLoading: false })
      return false
    }
  },

  register: async (userData: any) => {
    set({ isLoading: true })
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      if (response.ok) {
        const data = await response.json()
        
        set({
          user: data.user,
          token: data.token,
          isAuthenticated: true,
          isLoading: false,
        })

        localStorage.setItem('harmony_token', data.token)
        localStorage.setItem('harmony_user', JSON.stringify(data.user))
        
        return true
      } else {
        set({ isLoading: false })
        return false
      }
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error)
      set({ isLoading: false })
      return false
    }
  },

  logout: () => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    })
    
    localStorage.removeItem('harmony_token')
    localStorage.removeItem('harmony_user')
  },

  setUser: (user: User) => {
    set({ user, isAuthenticated: true })
  },

  setToken: (token: string) => {
    set({ token })
  },

  initialize: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('harmony_token')
      const userData = localStorage.getItem('harmony_user')
      
      if (token && userData && userData !== 'undefined') {
        try {
          const user = JSON.parse(userData)
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false
          })
        } catch (error) {
          console.error('Erreur initialisation store:', error)
          localStorage.removeItem('harmony_token')
          localStorage.removeItem('harmony_user')
        }
      }
    }
  }
}))

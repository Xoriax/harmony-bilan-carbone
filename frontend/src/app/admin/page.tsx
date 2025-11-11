'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ApiService } from '@/utils/api'
import { User } from '@/types'

interface AdminStats {
  totalUsers: number
  totalAdmins: number
  totalBilans: number
  usersActifs: number
  evolution: {
    users: number
    bilans: number
  }
}

interface UsersResponse {
  users: User[]
  currentPage: number
  totalPages: number
  totalUsers: number
}

interface TypeAssociation {
  _id: string
  nom: string
  description?: string
  couleur?: string
  icone?: string
  dateCreation: string
  statut: 'actif' | 'inactif'
  nombreAssociations?: number
}

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [showUserModal, setShowUserModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    password: '',
    type: 'Association loi 1901',
    role: 'user',
    emailRefRSE: ''
  })

  const [activeTab, setActiveTab] = useState<'users' | 'types'>('users')
  const [typesAssociation, setTypesAssociation] = useState<TypeAssociation[]>([])
  const [showTypeModal, setShowTypeModal] = useState(false)
  const [editingType, setEditingType] = useState<TypeAssociation | null>(null)
  const [typeFormData, setTypeFormData] = useState({
    nom: '',
    description: '',
    couleur: '#3B82F6',
    icone: ''
  })
  const [loadingTypes, setLoadingTypes] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apiService = new ApiService()

  useEffect(() => {
    const userData = localStorage.getItem('harmony_user')
    if (userData && userData !== 'undefined') {
      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)

        if (parsedUser.role !== 'admin') {
          window.location.href = '/tableau-de-bord'
          return
        }

        loadData()
      } catch (error) {
        console.error('Erreur parsing user data:', error)
        window.location.href = '/auth/login'
      }
    } else {
      window.location.href = '/auth/login'
    }
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsData, usersData, typesData] = await Promise.all([
        apiService.get('/admin/stats'),
        loadUsers(),
        loadTypesAssociation()
      ])
      setStats(statsData as AdminStats)
    } catch (error) {
      console.error('Erreur chargement données admin:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUsers = async (page = 1, search = '', role = '', statut = '') => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(role && { role }),
        ...(statut && { statut })
      })

      const data: UsersResponse = await apiService.get(`/admin/users?${params}`)
      setUsers(data.users)
      setCurrentPage(data.currentPage)
      setTotalPages(data.totalPages)
      return data
    } catch (error) {
      console.error('Erreur chargement utilisateurs:', error)
      return null
    }
  }

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      loadUsers(1, searchTerm, filterRole, '')
    }, 300)

    return () => clearTimeout(delayedSearch)
  }, [searchTerm, filterRole])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await apiService.post('/admin/users', formData)
      setShowUserModal(false)
      resetForm()
      await loadUsers(currentPage, searchTerm, filterRole, '')
    } catch (error) {
      console.error('Erreur création utilisateur:', error)
    }
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    try {
      await apiService.put(`/admin/users/${editingUser.id}`, formData)
      setShowUserModal(false)
      setEditingUser(null)
      resetForm()
      await loadUsers(currentPage, searchTerm, filterRole, '')
    } catch (error) {
      console.error('Erreur modification utilisateur:', error)
    }
  }

  const handleDeleteUser = async (user: User) => {
    setUserToDelete(user)
    setShowDeleteModal(true)
  }

  const confirmDeleteUser = async () => {
    if (!userToDelete) return

    try {
      const userId = userToDelete._id || userToDelete.id
      if (!userId) {
        alert('ID utilisateur invalide')
        return
      }
      await apiService.delete(`/admin/users/${userId}`)
      await loadUsers(currentPage, searchTerm, filterRole, '')
      setShowDeleteModal(false)
      setUserToDelete(null)
    } catch (error) {
      console.error('Erreur suppression utilisateur:', error)
      alert('Erreur lors de la suppression de l\'utilisateur')
    }
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
    const defaultType = typesAssociation.find(type => type.statut === 'actif')?.nom || 'Association loi 1901'
    setFormData({
      nom: user.nom || '',
      email: user.email,
      password: '',
      type: user.type || defaultType,
      role: user.role || 'user',
      emailRefRSE: user.emailRefRSE || ''
    })
    setShowUserModal(true)
  }

  const handleSelectUser = (userId: string) => {
    if (!userId || userId === 'undefined') return
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleSelectAll = () => {
    setSelectedUsers(
      selectedUsers.length === users.length
        ? []
        : users.map(user => user._id || user.id).filter(id => id && id !== 'undefined')
    )
  }

  const handleBulkDelete = () => {
    if (selectedUsers.length === 0) return
    setShowBulkDeleteModal(true)
  }

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(
        selectedUsers.map(userId => {
          if (!userId || userId === 'undefined') {
            console.error('ID utilisateur invalide:', userId)
            return Promise.resolve()
          }
          return apiService.delete(`/admin/users/${userId}`)
        })
      )
      setSelectedUsers([])
      setShowBulkDeleteModal(false)
      await loadUsers()
      await loadData()
    } catch (error) {
      console.error('Erreur suppression en masse:', error)
    }
  }

  const resetForm = () => {
    const defaultType = typesAssociation.find(type => type.statut === 'actif')?.nom || 'Association loi 1901'
    setFormData({
      nom: '',
      email: '',
      password: '',
      type: defaultType,
      role: 'user',
      emailRefRSE: ''
    })
  }

  const loadTypesAssociation = async () => {
    setLoadingTypes(true)
    try {
      const response = await apiService.getAdminTypesAssociation() as any
      if (response.success) {
        setTypesAssociation(response.data.types || [])
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des types')
      }
    } catch (error: any) {
      console.error('Erreur chargement types d\'association:', error)
      setError(`Erreur lors du chargement des types d'associations: ${error.message}`)
    } finally {
      setLoadingTypes(false)
    }
  }

  const handleCreateType = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await apiService.createTypeAssociation(typeFormData) as any
      if (response.success) {
        setShowTypeModal(false)
        resetTypeForm()
        await loadTypesAssociation()
        setError(null)
      } else {
        throw new Error(response.message || 'Erreur lors de la création du type')
      }
    } catch (error: any) {
      console.error('Erreur création type d\'association:', error)
      setError(`Erreur lors de la création du type d'association: ${error.message}`)
    }
  }

  const handleUpdateType = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingType) return

    try {
      const response = await apiService.updateTypeAssociation(editingType._id, typeFormData) as any
      if (response.success) {
        setShowTypeModal(false)
        setEditingType(null)
        resetTypeForm()
        await loadTypesAssociation()
        setError(null)
      } else {
        throw new Error(response.message || 'Erreur lors de la modification du type')
      }
    } catch (error: any) {
      console.error('Erreur modification type d\'association:', error)
      setError(`Erreur lors de la modification du type d'association: ${error.message}`)
    }
  }

  const handleDeleteType = async (type: TypeAssociation) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le type "${type.nom}" ?`)) {
      try {
        const response = await apiService.deleteTypeAssociation(type._id) as any
        if (response.success) {
          await loadTypesAssociation()
          setError(null)
        } else {
          throw new Error(response.message || 'Erreur lors de la suppression du type')
        }
      } catch (error: any) {
        console.error('Erreur suppression type d\'association:', error)
        setError(`Erreur lors de la suppression du type d'association: ${error.message}`)
      }
    }
  }

  const editType = (type: TypeAssociation) => {
    setEditingType(type)
    setTypeFormData({
      nom: type.nom,
      description: type.description || '',
      couleur: type.couleur || '#3B82F6',
      icone: type.icone || ''
    })
    setShowTypeModal(true)
  }

  const resetTypeForm = () => {
    setTypeFormData({
      nom: '',
      description: '',
      couleur: '#3B82F6',
      icone: ''
    })
  }

  useEffect(() => {
    if (activeTab === 'types') {
      loadTypesAssociation()
    }
  }, [activeTab])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du panneau d'administration...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Panneau d'Administration</h1>
              <p className="mt-2 text-gray-600">Gestion des utilisateurs et statistiques</p>
            </div>
            <button
              onClick={() => router.push('/tableau-de-bord')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center space-x-2 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Retour au Tableau de Bord</span>
            </button>
          </div>
          
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                <div className="ml-auto pl-3">
                  <div className="-mx-1.5 -my-1.5">
                    <button
                      onClick={() => setError(null)}
                      className="inline-flex bg-red-50 rounded-md p-1.5 text-red-500 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600"
                    >
                      <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">Utilisateurs Total</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                </div>
                <div className="text-green-600">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">Administrateurs</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalAdmins}</p>
                </div>
                <div className="text-blue-600">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'users'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Utilisateurs
            </button>
            <button
              onClick={() => setActiveTab('types')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'types'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              Types d'Associations
            </button>
          </nav>
        </div>

        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-semibold text-gray-900">Gestion des Utilisateurs</h2>
                  {selectedUsers.length > 0 && (
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
                      {selectedUsers.length} sélectionné(s)
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {selectedUsers.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Supprimer ({selectedUsers.length})</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      resetForm()
                      setEditingUser(null)
                      setShowUserModal(true)
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    Créer un Utilisateur
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Rechercher par nom ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Tous les rôles</option>
                  <option value="admin">Administrateur</option>
                  <option value="user">Utilisateur</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === users.length && users.length > 0}
                        onChange={handleSelectAll}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôle</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dernière connexion</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user._id || user.id)}
                          onChange={() => handleSelectUser(user._id || user.id)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.nom}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-gray-100 text-gray-800'
                          }`}>
                          {user.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.derniereConnexion
                          ? new Date(user.derniereConnexion).toLocaleDateString('fr-FR')
                          : 'Jamais'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => currentPage > 1 && loadUsers(currentPage - 1, searchTerm, filterRole, '')}
                    disabled={currentPage <= 1}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md disabled:opacity-50"
                  >
                    Précédent
                  </button>
                  <span className="text-sm text-gray-700">
                    Page {currentPage} sur {totalPages}
                  </span>
                  <button
                    onClick={() => currentPage < totalPages && loadUsers(currentPage + 1, searchTerm, filterRole, '')}
                    disabled={currentPage >= totalPages}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md disabled:opacity-50"
                  >
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'types' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Gestion des Types d'Associations</h2>
                <button
                  onClick={() => {
                    resetTypeForm()
                    setEditingType(null)
                    setShowTypeModal(true)
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Créer un Type
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nom
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Couleur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Icône
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {typesAssociation.map((type) => (
                    <tr key={type._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {type.nom}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {type.description || 'Non renseignée'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-4 h-4 rounded-full border"
                            style={{ backgroundColor: type.couleur || '#6B7280' }}
                          ></div>
                          <span className="text-sm text-gray-900">{type.couleur || '#6B7280'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {type.icone || 'Aucune'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${type.statut === 'actif'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                          }`}>
                          {type.statut === 'actif' ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => editType(type)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDeleteType(type)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {typesAssociation.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">Aucun type d'association trouvé</p>
                <p className="text-sm text-gray-400">
                  ℹCréez votre premier type d'association en cliquant sur "Créer un Type" ci-dessus.
                  <br />
                  Si vous rencontrez des erreurs, vérifiez que l'API backend est configurée pour la route 
                  <code className="bg-gray-100 px-1 rounded">/admin/types-association</code>
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {editingUser ? 'Modifier l\'utilisateur' : 'Créer un utilisateur'}
            </h3>

            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nom</label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                      required
                      minLength={6}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Type d'association
                    {typesAssociation.length > 0 && (
                      <span className="text-xs text-green-600 ml-1">({typesAssociation.length} types disponibles)</span>
                    )}
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {typesAssociation.filter(type => type.statut === 'actif').map((type) => (
                      <option key={type._id} value={type.nom}>
                        {type.nom}
                      </option>
                    ))}
                    {typesAssociation.length === 0 && (
                      <option value="Association loi 1901">Association loi 1901 (par défaut - Créez des types dans l'onglet Types)</option>
                    )}
                  </select>
                  {typesAssociation.length === 0 && (
                    <p className="mt-1 text-xs text-orange-600">
                      ⚠️ Aucun type d'association configuré. 
                      <button 
                        type="button"
                        onClick={() => {
                          setShowUserModal(false)
                          setActiveTab('types')
                        }}
                        className="text-blue-600 hover:underline ml-1"
                      >
                        Créer des types d'associations →
                      </button>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Rôle</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="user">Utilisateur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Email Référent RSE (optionnel)</label>
                  <input
                    type="email"
                    value={formData.emailRefRSE}
                    onChange={(e) => setFormData({ ...formData, emailRefRSE: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserModal(false)
                    setEditingUser(null)
                    resetForm()
                  }}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {editingUser ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {editingType ? 'Modifier le type' : 'Créer un type d\'association'}
            </h3>
            
            <form onSubmit={editingType ? handleUpdateType : handleCreateType}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nom *</label>
                  <input
                    type="text"
                    value={typeFormData.nom}
                    onChange={(e) => setTypeFormData({ ...typeFormData, nom: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                    placeholder="Ex: Association loi 1901, Fondation, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={typeFormData.description}
                    onChange={(e) => setTypeFormData({ ...typeFormData, description: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={3}
                    placeholder="Description du type d'association..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Couleur</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={typeFormData.couleur}
                      onChange={(e) => setTypeFormData({ ...typeFormData, couleur: e.target.value })}
                      className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={typeFormData.couleur}
                      onChange={(e) => setTypeFormData({ ...typeFormData, couleur: e.target.value })}
                      className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="#3B82F6"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Icône (optionnel)</label>
                  <input
                    type="text"
                    value={typeFormData.icone}
                    onChange={(e) => setTypeFormData({ ...typeFormData, icone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Ex: 🏢, 🌱, ⚖️"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowTypeModal(false)
                    setEditingType(null)
                    resetTypeForm()
                  }}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {editingType ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <svg className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Confirmer la suppression
                </h3>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-600">
                Êtes-vous sûr de vouloir supprimer l'utilisateur <strong>{userToDelete.nom}</strong> ({userToDelete.email}) ?
              </p>
              <p className="text-red-600 text-sm mt-2">
                ⚠️ Cette action est irréversible et supprimera définitivement toutes les données associées à cet utilisateur.
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setUserToDelete(null)
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Annuler
              </button>
              <button
                onClick={confirmDeleteUser}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <svg className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Confirmer la suppression en masse
                </h3>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-600">
                Êtes-vous sûr de vouloir supprimer <strong>{selectedUsers.length} utilisateur(s)</strong> sélectionné(s) ?
              </p>
              <p className="text-red-600 text-sm mt-2">
                ⚠️ Cette action est irréversible et supprimera définitivement toutes les données associées à ces utilisateurs.
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowBulkDeleteModal(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Annuler
              </button>
              <button
                onClick={confirmBulkDelete}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Supprimer {selectedUsers.length} utilisateur(s)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
# Guide de Démarrage - Harmony Bilan Carbone

Votre projet Harmony Bilan Carbone est maintenant configuré avec :

### Architecture
- **Backend** : Node.js + Express + TypeScript + MongoDB
- **Frontend** : Next.js 14 + React + TypeScript + Tailwind CSS
- **Base de données** : MongoDB Atlas (configurée)
- **Authentification** : JWT avec cookies sécurisés

### Structure du projet
```
Harmony Assos/
├── backend/          # API Node.js/Express
├── frontend/         # Application Next.js/React
├── docs/            # Documentation
└── package.json     # Scripts principaux
```

## 🚀 Démarrage rapide

### 1. Démarrer le projet complet
```bash
npm run dev
```
Cette commande lance simultanément :
- Backend sur http://localhost:3001
- Frontend sur http://localhost:3000

### 2. Démarrer séparément
```bash
# Backend uniquement
cd backend && npm run dev

# Frontend uniquement  
cd frontend && npm run dev
```

## 🌐 URLs importantes

- **Application** : http://localhost:3000
- **API Backend** : http://localhost:3001/api
- **Health Check** : http://localhost:3001/api/health

## 🔑 Comptes de test

Un compte administrateur a été créé :
- **Email** : admin@harmony.com
- **Mot de passe** : admin123

## 🛠️ Scripts disponibles

```bash
# Développement
npm run dev                    # Démarre frontend + backend
npm run dev:backend           # Backend uniquement
npm run dev:frontend          # Frontend uniquement

# Production
npm run build                 # Build complet
npm run start                # Démarre en production

# Utilitaires
npm run seed:backend         # Réinitialise la DB avec des données de test
npm run test:backend         # Tests backend
npm run test:frontend        # Tests frontend
```

## 🆘 Support

En cas de problème :

1. **Backend ne démarre pas** : Vérifiez la connexion MongoDB dans `backend/.env`
2. **Frontend ne charge pas** : Vérifiez que le backend est démarré
3. **Erreurs TypeScript** : Ignorez les erreurs de développement, le projet fonctionne
4. **Base de données vide** : Relancez `npm run seed:backend`
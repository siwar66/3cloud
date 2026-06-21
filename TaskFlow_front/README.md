# TaskFlow 📋

Une application moderne de gestion de tâches construite avec Next.js 14, TypeScript, et TailwindCSS.

![Next.js](https://img.shields.io/badge/Next.js-15.5.4-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.0-06B6D4)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Latest-000000)

## ✨ Fonctionnalités

### 🔐 Authentification
- Système d'authentification complet avec login/signup
- Protection des routes avec middleware
- Session persistante avec localStorage
- Identifiants de démonstration inclus

### 📝 Gestion des Tâches
- **CRUD complet** : Créer, lire, modifier, supprimer des tâches
- **Catégories personnalisées** : Organisez vos tâches par catégories
- **Priorités** : Basse, Moyenne, Haute, Critique
- **Statuts** : Todo, En cours, Terminé
- **Dates d'échéance** : Gestion des délais avec alertes
- **Drag & Drop** : Réorganisation intuitive des tâches

### 🔍 Recherche et Filtrage
- **Recherche en temps réel** par titre et description
- **Filtrage avancé** par statut, priorité, catégorie, date
- **Tri personnalisable** par date, priorité, statut
- **Actions en lot** : Suppression et modification multiple

### 🎨 Interface Utilisateur
- **Design moderne** et épuré avec shadcn/ui
- **Thème automatique** clair/sombre avec switch manuel
- **Responsive design** optimisé mobile/desktop
- **Animations fluides** avec Framer Motion
- **Notifications toast** pour les actions utilisateur
- **Raccourcis clavier** pour une navigation rapide

### 💾 Stockage
- **Offline-first** avec IndexedDB (localforage)
- **Synchronisation automatique** des données
- **Préparé pour Supabase** avec architecture repository
- **Sauvegarde locale** persistante

### 📊 Dashboard et Analytics
- **Vue d'ensemble** avec statistiques des tâches
- **Graphiques** de répartition par statut et priorité
- **Tâches en retard** avec alertes visuelles
- **Activité récente** et historique des actions

## 🚀 Installation Rapide

### Prérequis
- Node.js 18+ 
- npm ou yarn
- Git

### Installation Automatique

**Windows (PowerShell) :**
```powershell
# Cloner le projet
git clone <votre-repo>
cd front

# Exécuter le script d'installation
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\install.ps1
```

**Linux/Mac (Bash) :**
```bash
# Cloner le projet
git clone <votre-repo>
cd front

# Exécuter le script d'installation
chmod +x install.sh
./install.sh
```

### Installation Manuelle

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer l'environnement
cp .env.example .env.local

# 3. Démarrer l'application
npm run dev
```

L'application sera disponible sur [http://localhost:3000](http://localhost:3000)

## 🔑 Identifiants de Démonstration

Pour tester l'application immédiatement :

- **Email :** `user@example.com`
- **Mot de passe :** `password123`

## 🛠️ Technologies Utilisées

### Core Framework
- **Next.js 15.5.4** - Framework React avec App Router
- **TypeScript** - Typage statique pour JavaScript
- **React 19** - Bibliothèque UI

### Styling & UI
- **TailwindCSS 4.0** - Framework CSS utility-first
- **shadcn/ui** - Composants UI modernes et accessibles
- **Framer Motion** - Animations fluides
- **Lucide React** - Icônes SVG optimisées

### State Management
- **Zustand** - Gestion d'état simple et performante
- **React Hook Form** - Gestion des formulaires
- **Zod** - Validation de schémas TypeScript

### Data & Storage
- **localforage** - Interface IndexedDB/localStorage
- **date-fns** - Manipulation des dates
- **Architecture Repository** - Préparé pour Supabase

### Development
- **ESLint** - Linting JavaScript/TypeScript
- **Prettier** - Formatage de code
- **Vitest** - Tests unitaires rapides

## 📁 Structure du Projet

```
src/
├── app/                    # App Router (Next.js 14)
│   ├── (app)/             # Routes protégées
│   │   ├── dashboard/     # Page tableau de bord
│   │   ├── tasks/         # Gestion des tâches
│   │   └── settings/      # Configuration utilisateur
│   ├── (auth)/            # Routes d'authentification
│   │   └── auth/          # Login/Signup
│   ├── globals.css        # Styles globaux
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Page d'accueil
├── components/            # Composants réutilisables
│   ├── ui/               # Composants shadcn/ui
│   ├── tasks/            # Composants spécifiques aux tâches
│   ├── auth/             # Composants d'authentification
│   └── layout/           # Composants de layout
├── hooks/                # Custom React hooks
│   ├── useTasksStore.ts  # Store Zustand des tâches
│   ├── useAuthStore.ts   # Store d'authentification
│   └── useSettingsStore.ts # Store des paramètres
├── lib/                  # Utilitaires et configuration
│   ├── auth.ts           # Service d'authentification
│   ├── repo.ts           # Repository pattern
│   ├── utils.ts          # Utilitaires généraux
│   └── validations.ts    # Schémas Zod
└── types/                # Définitions TypeScript
    └── index.ts          # Types principaux
```

## 🎯 Fonctionnalités Détaillées

### Gestion des Tâches
- ✅ Création avec titre, description, priorité, catégorie, date d'échéance
- ✅ Modification en ligne avec dialog modal
- ✅ Suppression avec confirmation
- ✅ Changement de statut par drag & drop
- ✅ Duplication de tâches
- ✅ Archivage et restauration

### Filtrage et Recherche
- ✅ Recherche textuelle temps réel
- ✅ Filtres par statut (Todo, En cours, Terminé)
- ✅ Filtres par priorité (Basse à Critique)
- ✅ Filtres par catégorie personnalisée
- ✅ Filtres par date (Aujourd'hui, Cette semaine, Ce mois)
- ✅ Tri par date de création, échéance, priorité, statut

### Interface Utilisateur
- ✅ Mode sombre/clair automatique avec switch manuel
- ✅ Design responsive mobile-first
- ✅ Animations de transition fluides
- ✅ Loading states et skeleton loaders
- ✅ Toasts pour feedback utilisateur
- ✅ Raccourcis clavier (Ctrl+K recherche, Ctrl+N nouvelle tâche)

### Authentification
- ✅ Login/Signup avec validation
- ✅ Protection des routes par middleware
- ✅ Session persistante
- ✅ Logout avec nettoyage des données

## 🔧 Scripts Disponibles

```bash
# Développement
npm run dev          # Démarrer en mode développement
npm run build        # Build de production
npm run start        # Démarrer en mode production
npm run lint         # Linter le code
npm run lint:fix     # Corriger automatiquement
npm run type-check   # Vérification TypeScript

# Tests
npm run test         # Lancer les tests
npm run test:watch   # Tests en mode watch
npm run test:ui      # Interface graphique des tests

# Utilitaires
npm run format       # Formater avec Prettier
npm run clean        # Nettoyer node_modules et caches
```

## 🔐 Configuration Environnement

Créez un fichier `.env.local` :

```env
# Application
NEXT_PUBLIC_APP_NAME=TaskFlow
NEXT_PUBLIC_APP_VERSION=1.0.0

# Base de données (optionnel - Supabase)
# DATABASE_URL=your_supabase_url
# SUPABASE_ANON_KEY=your_anon_key
```

## 🚀 Déploiement

### Vercel (Recommandé)
```bash
# 1. Installer Vercel CLI
npm i -g vercel

# 2. Déployer
vercel

# 3. Configurer les variables d'environnement
vercel env add NEXT_PUBLIC_APP_NAME
```

### Netlify
```bash
# 1. Build pour production
npm run build

# 2. Déployer le dossier .next
```

### Docker
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

## 🛣️ Roadmap

### Version 1.1
- [ ] **Collaboration** : Partage de listes entre utilisateurs
- [ ] **Synchronisation cloud** : Intégration Supabase complète
- [ ] **Notifications push** : Rappels pour les échéances
- [ ] **Export/Import** : Sauvegarde au format JSON/CSV

### Version 1.2
- [ ] **Templates** : Modèles de tâches pré-configurés
- [ ] **Étiquettes** : Système de tags flexible
- [ ] **Sous-tâches** : Tâches hiérarchiques
- [ ] **Commentaires** : Notes et historique par tâche

### Version 1.3
- [ ] **PWA** : Application installable
- [ ] **Mode hors ligne** : Synchronisation en arrière-plan
- [ ] **Intégrations** : Calendar, Slack, Trello
- [ ] **Analytics** : Statistiques de productivité

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/amazing-feature`)
3. Commit vos changements (`git commit -m 'Add amazing feature'`)
4. Push sur la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- [Next.js](https://nextjs.org) pour le framework
- [shadcn/ui](https://ui.shadcn.com) pour les composants
- [TailwindCSS](https://tailwindcss.com) pour le styling
- [Zustand](https://github.com/pmndrs/zustand) pour la gestion d'état
- [Lucide](https://lucide.dev) pour les icônes

---

**TaskFlow** - Gérez vos tâches avec style et efficacité ! ✨

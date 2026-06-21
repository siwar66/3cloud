#!/bin/bash

# Script d'installation automatique pour TaskFlow
# Application de gestion de tâches Next.js 14 + TypeScript + TailwindCSS

echo "🚀 Installation automatique de TaskFlow"
echo "======================================="

# Vérification des prérequis
echo "📋 Vérification des prérequis..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé"
    exit 1
fi

# Couleurs pour l'affichage
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}✅ Node.js et npm détectés${NC}"

# Installation des dépendances
echo -e "${BLUE}📦 Installation des dépendances...${NC}"
npm install

# Configuration de l'environnement
echo -e "${BLUE}⚙️  Configuration de l'environnement...${NC}"

# Génération du fichier .env.local
cat > .env.local << EOF
# Configuration locale pour TaskFlow
NEXT_PUBLIC_APP_NAME=TaskFlow
NEXT_PUBLIC_APP_VERSION=1.0.0
EOF

# Configuration ESLint
echo -e "${BLUE}🔍 Configuration d'ESLint et Prettier...${NC}"

# Ajout des scripts de test et de qualité
npm pkg set scripts.test="vitest"
npm pkg set scripts.test:watch="vitest --watch"
npm pkg set scripts.test:ui="vitest --ui"
npm pkg set scripts.format="prettier --write ."
npm pkg set scripts.format:check="prettier --check ."
npm pkg set scripts.type-check="tsc --noEmit"

# Configuration Prettier
cat > .prettierrc << EOF
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
EOF

# Configuration Vitest
cat > vitest.config.ts << EOF
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
EOF

# Fichier de setup pour les tests
mkdir -p src/test
cat > src/test/setup.ts << EOF
import '@testing-library/jest-dom'
EOF

# Configuration TypeScript pour les tests
cat > tsconfig.json << EOF
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    "src/test/**/*.ts"
  ],
  "exclude": ["node_modules"]
}
EOF

# Configuration GitHub Actions (optionnel)
mkdir -p .github/workflows
cat > .github/workflows/ci.yml << EOF
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Run type check
      run: npm run type-check
    
    - name: Run tests
      run: npm run test
    
    - name: Build application
      run: npm run build
EOF

# Mise à jour du README
cat > README.md << EOF
# TaskFlow 📋

Une application de gestion de tâches moderne construite avec Next.js 14, TypeScript, TailwindCSS et shadcn/ui.

## ✨ Fonctionnalités

- 🔐 **Authentification** - Système d'auth avec mock credentials
- 📝 **CRUD Tâches** - Création, modification, suppression de tâches
- 🏷️ **Tags et Priorités** - Organisation avec tags et niveaux de priorité
- 📅 **Dates d'échéance** - Gestion des deadlines
- ✅ **Sous-tâches** - Décomposition en sous-tâches
- 🔍 **Recherche et Filtres** - Recherche textuelle et filtres avancés
- 📱 **Responsive** - Interface adaptative mobile/desktop
- 🌓 **Mode Sombre** - Thème clair/sombre automatique
- ⌨️ **Raccourcis Clavier** - Navigation rapide
- 🚫 **Mode Hors Ligne** - Stockage local avec IndexedDB
- 🎭 **Drag & Drop** - Réorganisation des tâches
- 📊 **Tableaux de Bord** - Vue d'ensemble et métriques

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+ 
- npm ou yarn

### Installation

\`\`\`bash
# Cloner le repository
git clone <url-du-repo>
cd taskflow

# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev
\`\`\`

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

### Identifiants de démonstration

- **Email**: user@example.com
- **Mot de passe**: password123

## 🛠️ Stack Technique

### Frontend
- **Next.js 14** - Framework React avec App Router
- **TypeScript** - Typage statique
- **TailwindCSS** - Framework CSS utilitaire
- **shadcn/ui** - Composants UI

### État et Données
- **Zustand** - Gestion d'état légère
- **React Hook Form** - Gestion des formulaires
- **Zod** - Validation des schémas
- **LocalForage** - Stockage local IndexedDB

### Fonctionnalités
- **Framer Motion** - Animations fluides
- **date-fns** - Manipulation des dates
- **@dnd-kit** - Drag & drop
- **Sonner** - Notifications toast
- **Lucide React** - Icônes

### Développement
- **ESLint** - Linting
- **Prettier** - Formatage de code
- **Vitest** - Tests unitaires
- **Playwright** - Tests E2E

## 📁 Structure du Projet

\`\`\`
src/
├── app/                    # App Router (Next.js 14)
│   ├── (auth)/            # Groupe d'authentification
│   ├── (app)/             # Groupe application principale
│   └── globals.css        # Styles globaux
├── components/            # Composants React
│   ├── ui/                # Composants shadcn/ui
│   ├── tasks/             # Composants spécifiques aux tâches
│   └── common/            # Composants communs
├── hooks/                 # Hooks Zustand
├── lib/                   # Utilitaires et services
├── types/                 # Types TypeScript
└── test/                  # Configuration des tests
\`\`\`

## 🎯 Scripts Disponibles

\`\`\`bash
# Développement
npm run dev              # Démarrer en mode développement
npm run build            # Build de production
npm run start            # Démarrer en mode production

# Qualité de code
npm run lint             # Vérification ESLint
npm run format           # Formatage avec Prettier
npm run type-check       # Vérification TypeScript

# Tests
npm run test             # Tests unitaires
npm run test:watch       # Tests en mode watch
npm run test:ui          # Interface graphique des tests
\`\`\`

## 🏗️ Architecture

### Gestion d'État
- **useAuthStore** - Authentification et utilisateur
- **useTasksStore** - Gestion des tâches et opérations CRUD
- **useSettingsStore** - Préférences utilisateur

### Stockage
- **LocalForage** - Persistance hors ligne (IndexedDB)
- **Repository Pattern** - Abstraction pour future intégration Supabase

### Authentification
- Mode mock par défaut avec credentials de test
- Middleware de protection des routes
- Structure prête pour intégration avec des services d'auth réels

## 🔧 Configuration

### Variables d'Environnement

Créez un fichier \`.env.local\`:

\`\`\`env
NEXT_PUBLIC_APP_NAME=TaskFlow
NEXT_PUBLIC_APP_VERSION=1.0.0
\`\`\`

### Personnalisation des Thèmes

Les couleurs sont configurables dans \`src/app/globals.css\` via les variables CSS custom.

## 🚀 Déploiement

### Vercel (Recommandé)

\`\`\`bash
# Installation de Vercel CLI
npm i -g vercel

# Déploiement
vercel
\`\`\`

### Autres Plateformes

L'application est une SPA statique et peut être déployée sur :
- Netlify
- GitHub Pages  
- AWS S3 + CloudFront
- Tout serveur statique

## 🤝 Contribution

Les contributions sont les bienvenues ! Veuillez :

1. Fork le projet
2. Créer une branche feature (\`git checkout -b feature/nouvelle-fonctionnalite\`)
3. Commit vos changements (\`git commit -m 'Ajout nouvelle fonctionnalité'\`)
4. Push vers la branche (\`git push origin feature/nouvelle-fonctionnalite\`)
5. Ouvrir une Pull Request

## 📝 Roadmap

- [ ] Intégration Supabase backend
- [ ] Mode collaboratif multi-utilisateurs
- [ ] Synchronisation temps réel
- [ ] App mobile React Native
- [ ] Intégration calendrier (Google Calendar, Outlook)
- [ ] Export PDF des rapports
- [ ] Notifications push

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [shadcn/ui](https://ui.shadcn.com/) pour les composants UI
- [Tailwind CSS](https://tailwindcss.com/) pour le framework CSS
- [Next.js](https://nextjs.org/) pour le framework React
- [Vercel](https://vercel.com/) pour l'hébergement

---

Développé avec ❤️ par [Votre Nom]
EOF

echo -e "${GREEN}✅ Configuration terminée !${NC}"
echo -e "${YELLOW}📋 Résumé de l'installation :${NC}"
echo -e "${BLUE}   • Next.js 14 avec App Router${NC}"
echo -e "${BLUE}   • TypeScript configuré${NC}"
echo -e "${BLUE}   • TailwindCSS et shadcn/ui${NC}"
echo -e "${BLUE}   • Zustand pour l'état${NC}"
echo -e "${BLUE}   • Tests avec Vitest${NC}"
echo -e "${BLUE}   • ESLint et Prettier${NC}"
echo -e "${BLUE}   • GitHub Actions CI/CD${NC}"

echo ""
echo -e "${GREEN}🎉 TaskFlow est prêt à l'emploi !${NC}"
echo ""
echo -e "${YELLOW}Pour démarrer l'application :${NC}"
echo -e "${BLUE}   npm run dev${NC}"
echo ""
echo -e "${YELLOW}Identifiants de démonstration :${NC}"
echo -e "${BLUE}   Email: user@example.com${NC}"
echo -e "${BLUE}   Mot de passe: password123${NC}"
echo ""
echo -e "${GREEN}✨ Bon développement !${NC}"
EOF
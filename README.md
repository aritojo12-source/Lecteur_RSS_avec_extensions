<div align="center">

# 📡 RSS Reader

**Application desktop multiplateforme de lecture de flux RSS**

*React · Express · SQLite · Electron*

---

![React](https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-29-47848F?style=flat-square&logo=electron&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=flat-square&logo=express&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/Licence-MIT-green?style=flat-square)

</div>

---

## Table des matières

- [Présentation](#1-présentation-du-projet)
- [Fonctionnalités](#fonctionnalités)
- [Captures d'écran](#captures-décran)
- [Architecture](#2-architecture-du-projet)
- [Frontend React](#3-frontend-react)
- [Backend Express](#4-backend-express-rss-server)
- [Electron Desktop](#5-application-desktop--electron)
- [Installation](#6-installation-et-démarrage)
- [Dépendances](#7-dépendances)
- [Améliorations prévues](#8-améliorations-prévues)
- [Licence](#9-licence)

---

## 1. Présentation du projet

RSS Reader est une application desktop **100 % autonome** permettant de lire des flux RSS depuis n'importe quelle source. Développée avec React pour le frontend, Express pour le backend et Electron pour l'empaquetage desktop, elle fonctionne nativement sur **Windows, macOS et Linux** sans aucune dépendance externe à installer.

> **✅ Aucun serveur externe requis** — La base de données SQLite est embarquée directement dans l'application. Pas de MongoDB, pas de MySQL, pas de configuration supplémentaire.

---

## Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 🔐 Authentification | Inscription et connexion par email / mot de passe |
| 📰 Lecteur RSS | Chargement de n'importe quel flux RSS via son URL |
| 🖼️ Affichage enrichi | Articles avec image, titre et date en français |
| ⭐ Favoris | Ajout et suppression d'articles favoris persistés en base |
| 🕘 Historique | 5 dernières URLs RSS consultées, mémorisées localement |
| 🌙 Thème | Mode sombre / mode clair avec mémorisation de la préférence |
| 🖥️ Desktop natif | Application installable grâce à Electron |

---

## Captures d'écran

> *Ajoutez vos captures d'écran ici en remplaçant les chemins ci-dessous.*

```
![Page de connexion](docs/screenshots/login.png)
![Lecteur RSS](docs/screenshots/home.png)
![Favoris](docs/screenshots/favorites.png)
```

---

## 2. Architecture du projet

Le projet est organisé en deux parties distinctes — le frontend React et le backend Express — qu'Electron enveloppe pour produire une application desktop.

```
PROJET_RSS/
├── exemple_react/               ← Frontend React + config Electron
│   ├── public/
│   │   └── electron.js          ← Processus principal Electron
│   ├── src/
│   │   ├── App.js               ← Routeur React (BrowserRouter)
│   │   ├── Login.js             ← Page de connexion
│   │   ├── Sinup.js             ← Page d'inscription
│   │   ├── Home.js              ← Lecteur RSS principal
│   │   ├── Favorites.js         ← Page des articles favoris
│   │   ├── interface.css        ← Styles login / signup
│   │   └── main.css             ← Styles home / favoris
│   └── package.json             ← Config React + electron-builder
│
└── rss-server/                  ← Backend Express
    ├── index.js                 ← Serveur API REST (port 4000)
    ├── rss_reader.db            ← Base SQLite (créée automatiquement)
    └── package.json             ← Dépendances backend
```

### Flux de données

```
┌─────────────┐   spawn()   ┌──────────────────┐
│  Electron   │────────────▶│  Express :4000   │
│ (electron.js│             │  (rss-server/)   │
└──────┬──────┘             └────────┬─────────┘
       │ loadURL()                   │ better-sqlite3
       ▼                             ▼
┌─────────────┐  axios HTTP  ┌──────────────────┐
│  React UI   │◀────────────▶│  rss_reader.db   │
│  (src/)     │              │  (SQLite)        │
└─────────────┘              └──────────────────┘
```

Au démarrage, Electron lance le serveur Express en arrière-plan via `spawn()`, puis ouvre une `BrowserWindow` qui charge l'interface React. Toutes les requêtes HTTP de React transitent vers l'API Express sur le port 4000, qui interroge la base SQLite locale.

---

## 3. Frontend React

### 3.1 Routage — `App.js`

Le composant racine configure 5 routes. Toute URL non reconnue redirige vers la page de connexion.

| Route | Composant | Rôle |
|---|---|---|
| `/login` | `Login.js` | Page de connexion *(page par défaut)* |
| `/sinup` | `Sinup.js` | Création de compte |
| `/home` | `Home.js` | Lecteur RSS principal |
| `/favorites` | `Favorites.js` | Gestion des favoris |
| `*` | `Login.js` | Fallback — toute URL inconnue |

### 3.2 `Login.js` — Authentification

Envoie une requête `POST /login`. En cas de succès (`"Success"`), l'email est stocké dans le `localStorage` (clé `"user"`) et l'utilisateur est redirigé vers `/home`.

> **⚠️ Sécurité** — Les mots de passe sont actuellement comparés en clair côté backend. Pour une mise en production, utiliser **bcrypt** pour le hachage.

### 3.3 `Sinup.js` — Inscription

Formulaire en 3 champs (nom, email, mot de passe). Envoie une requête `POST /register`. L'email est soumis à une contrainte `UNIQUE` en base — une tentative de doublon retourne une erreur `409`.

### 3.4 `Home.js` — Lecteur RSS

Page principale de l'application. Responsabilités :

- Vérification de la session au chargement (redirection si non connecté)
- Chargement et affichage des articles du flux RSS sélectionné
- Gestion de l'historique des URLs (5 entrées max, persisté en `localStorage`)
- Bascule dark / light mode (classe `dark` sur `<body>`, persistée en `localStorage`)
- Ajout d'un article aux favoris via `POST /favorites`

Chaque article affiché contient une image (si disponible dans le flux), un titre, la date formatée en français et un lien vers l'article original.

> **🐛 Bug connu** — L'appel `axios.post()` dans `addFavorite()` n'est pas précédé de `await`. La promesse n'est pas attendue, ce qui rend silencieuses les erreurs éventuelles.

### 3.5 `Favorites.js` — Gestion des favoris

Affiche tous les articles favoris de l'utilisateur connecté. Gère trois états d'interface :

- **Chargement** — spinner animé pendant la requête `GET`
- **Erreur** — message d'erreur avec bouton « Réessayer »
- **Liste vide** — état vide avec message explicatif

La suppression d'un favori active un indicateur de chargement sur le bouton concerné (état `deletingId`) pour bloquer les clics multiples.

> **🔧 Correction requise** — Le composant référence `item._id` (identifiant MongoDB). Après migration vers SQLite, remplacer par `item.id` dans la `key` React et dans l'appel `DELETE`.

---

## 4. Backend Express (`rss-server/`)

Le serveur Express tourne sur le **port 4000**. Il expose une API REST avec 6 endpoints et utilise `better-sqlite3` pour la persistance.

### 4.1 Base de données SQLite

Les deux tables sont créées automatiquement au premier démarrage via `CREATE TABLE IF NOT EXISTS`.

#### Table `personnes`

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Identifiant unique |
| `name` | TEXT | NOT NULL | Nom de l'utilisateur |
| `email` | TEXT | NOT NULL, UNIQUE | Adresse email (identifiant de connexion) |
| `password` | TEXT | NOT NULL | Mot de passe *(texte clair — voir sécurité)* |
| `createdAt` | TEXT | DEFAULT `datetime('now')` | Date de création |

#### Table `favorites`

| Colonne | Type | Contrainte | Description |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Identifiant unique |
| `user` | TEXT | NOT NULL | Email de l'utilisateur propriétaire |
| `title` | TEXT | — | Titre de l'article |
| `link` | TEXT | — | URL de l'article original |
| `pubDate` | TEXT | — | Date de publication |
| `createdAt` | TEXT | DEFAULT `datetime('now')` | Date d'ajout aux favoris |

### 4.2 Endpoints API

| Méthode | Route | Corps / Paramètre | Réponse |
|---|---|---|---|
| `POST` | `/register` | `{ name, email, password }` | Objet utilisateur créé ou erreur `409` |
| `POST` | `/login` | `{ email, password }` | `"Success"` ou message d'erreur |
| `GET` | `/home?url=...` | URL du flux RSS *(query string)* | Tableau d'articles `{ title, link, pubDate, image }` |
| `POST` | `/favorites` | `{ user, title, link, pubDate }` | Favori créé |
| `GET` | `/favorites/:user` | Email utilisateur *(param)* | Tableau de favoris *(ordre anti-chronologique)* |
| `DELETE` | `/favorites/:id` | ID du favori *(param)* | `"Deleted"` |

### 4.3 Parsing RSS

Le backend utilise `rss-parser` pour récupérer et analyser les flux. Pour chaque article, l'image est extraite en testant plusieurs emplacements dans les formats RSS/Atom :

```js
const image =
  item.enclosure?.url ||
  item['media:content']?.[0]?.url ||
  item['media:thumbnail']?.[0]?.url ||
  item.content?.match(/<img.*?src="(.*?)"/)?.[1] ||
  null;
```

---

## 5. Application Desktop — Electron

Electron transforme l'application web en logiciel installable natif. Le fichier `public/electron.js` est le point d'entrée du processus principal.

### 5.1 Fonctionnement

1. Electron lance le serveur Express en arrière-plan via `spawn(node, [serverPath])`
2. La variable d'environnement `DB_PATH` pointe vers le dossier `userData` de l'OS
3. Electron attend 1,5 seconde que le serveur soit prêt
4. Une `BrowserWindow` est créée et charge l'interface :
   - **Développement** → `http://localhost:3000` (serveur React dev)
   - **Production** → `build/index.html` (build statique)

### 5.2 Emplacement de la base de données

La base SQLite est stockée dans le dossier `userData` d'Electron, qui persiste entre les mises à jour et réinstallations.

| OS | Chemin |
|---|---|
| **Windows** | `C:\Users\<nom>\AppData\Roaming\rss-reader\rss_reader.db` |
| **macOS** | `~/Library/Application Support/rss-reader/rss_reader.db` |
| **Linux** | `~/.config/rss-reader/rss_reader.db` |

> **💾 Persistance garantie** — Stocker la DB dans `userData` assure que les comptes et favoris ne sont jamais perdus lors d'une mise à jour de l'application.

### 5.3 Scripts de build

| Commande | Action |
|---|---|
| `npm run electron-dev` | Lance React + Electron en mode développement |
| `npm run dist` | Build React puis génère l'installateur pour l'OS courant |
| `npm run dist:win` | Génère un installateur `.exe` (Windows NSIS) |
| `npm run dist:mac` | Génère un fichier `.dmg` (macOS) |
| `npm run dist:linux` | Génère un fichier `.AppImage` (Linux) |

---

## 6. Installation et démarrage

### Prérequis

- **Node.js** 18 ou supérieur
- **npm** 9 ou supérieur

### Étapes

**1. Cloner le projet**

```bash
git clone <url-du-repo>
cd PROJET_RSS
```

**2. Installer les dépendances du backend**

```bash
cd rss-server
npm install
```

**3. Installer les dépendances du frontend**

```bash
cd ../exemple_react
npm install
```

**4. Lancer en mode développement**

```bash
npm run electron-dev
```

Cette commande démarre simultanément le serveur React (port 3000) et Electron. Elle attend que React soit prêt avant d'ouvrir la fenêtre.

**5. Générer un installateur**

```bash
npm run dist
```

L'installateur est généré dans `exemple_react/dist/`. Il embarque le frontend React, le backend Express et toutes les dépendances npm nécessaires — aucune installation supplémentaire requise sur la machine cible.

---

## 7. Dépendances

### Frontend (`exemple_react/`)

| Package | Version | Rôle |
|---|---|---|
| `react` | ^18.2.0 | Bibliothèque UI principale |
| `react-dom` | ^18.2.0 | Rendu React dans le DOM |
| `react-router-dom` | ^6.0.0 | Routage entre les pages |
| `axios` | ^1.6.0 | Requêtes HTTP vers le backend |
| `electron` | ^29.0.0 | Empaquetage desktop *(dev)* |
| `electron-builder` | ^24.9.0 | Génération des installateurs *(dev)* |
| `electron-is-dev` | ^2.0.0 | Détection du mode dev / prod |
| `concurrently` | ^8.2.0 | Lancer React + Electron en parallèle *(dev)* |
| `wait-on` | ^7.2.0 | Attendre que React soit prêt *(dev)* |

### Backend (`rss-server/`)

| Package | Version | Rôle |
|---|---|---|
| `express` | ^4.18.2 | Serveur HTTP / API REST |
| `rss-parser` | ^3.13.0 | Parsing des flux RSS/Atom |
| `better-sqlite3` | ^9.4.3 | Base de données SQLite embarquée |
| `cors` | ^2.8.5 | Gestion des requêtes cross-origin |

---

## 8. Améliorations prévues

- [ ] **Sécurité** — Hacher les mots de passe avec `bcrypt` avant stockage
- [ ] **Auth** — Remplacer la session `localStorage` par des **JWT** (JSON Web Tokens)
- [ ] **Bug** — Corriger `item._id` → `item.id` dans `Favorites.js` après migration SQLite
- [ ] **Bug** — Ajouter `await` sur `axios.post()` dans `addFavorite()` de `Home.js`
- [ ] **UX** — Afficher un message d'erreur visible quand le chargement RSS échoue
- [ ] **UX** — Confirmation visuelle après ajout aux favoris (remplacer `alert()`)
- [ ] **i18n** — Internationalisation pour le support multilingue
- [ ] **Tests** — Tests automatisés avec Jest et React Testing Library
- [ ] **CI/CD** — Pipeline GitHub Actions pour build automatique des installateurs

---

## 9. Licence

Ce projet est distribué sous **licence MIT**. Vous êtes libre de l'utiliser, le modifier et le distribuer à condition de conserver la mention de licence originale.

---

<div align="center">

*Développé avec ❤️ — React · Express · SQLite · Electron*

</div>

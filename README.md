# SENBibliotheque

Application web de gestion de bibliotheque : catalogue public, comptes lecteurs, emprunts et espace d'administration.

Le projet est actuellement utilise dans un environnement de test. Le frontend est une application React/Vite publiee sur GitHub Pages; l'API NestJS et la base PostgreSQL sont hebergees separement.

Pour le perimetre fonctionnel et les ameliorations envisagees, consulter le [cahier des charges](./CAHIER_DES_CHARGES.md).

## Fonctionnalites

- Parcourir, rechercher, filtrer et trier le catalogue.
- Consulter les informations d'un livre et sa disponibilite.
- Creer un compte, se connecter et demander une reinitialisation du mot de passe.
- Emprunter un livre disponible et consulter ses emprunts.
- Gerer les livres et consulter les utilisateurs et emprunts avec un compte administrateur.
- Consulter les statistiques du tableau de bord.

La lecture de fichiers PDF ou EPUB n'est pas encore disponible.

## Interface et theme

L'interface utilise une direction editoriale bleu nuit et or, avec des fonds ivoire en mode clair. Le mode clair est affiche par defaut lors d'une nouvelle visite; le choix du mode clair ou sombre est ensuite memorise sur l'appareil. Les couleurs vertes restent utilisees pour certains statuts, comme la disponibilite ou la confirmation d'une action.

## Architecture

- **Frontend** : React, TypeScript, Vite et Tailwind CSS.
- **API** : NestJS, dans le depot [senbib-backend](https://github.com/Massamba-commits/senbib-backend).
- **Base de donnees** : PostgreSQL.
- **Hebergement de test actuel** : GitHub Pages pour le frontend; Render pour l'API et PostgreSQL.

## Prerequis

- Node.js et npm.
- Git.
- PostgreSQL pour un environnement local, ou une base PostgreSQL accessible.

## Installation locale

Cloner les deux depots :

Executer ces commandes depuis un dossier parent qui ne contient pas deja ces deux depots.

```powershell
git clone https://github.com/Massamba-commits/Bibliotheque.git
git clone https://github.com/Massamba-commits/senbib-backend.git
```

### Configurer et lancer le backend

Dans un terminal PowerShell :

```powershell
Set-Location .\senbib-backend
npm ci
```

Creer un fichier `.env` a la racine du depot backend et y renseigner les parametres adaptes a votre environnement :

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=nom_utilisateur
DB_PASSWORD=mot_de_passe
DB_NAME=nom_base
JWT_SECRET=remplacer_par_un_secret_long_et_aleatoire
JWT_EXPIRES_IN=1d
FRONTEND_ORIGIN=http://localhost:5173
```

Les variables `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER` et `MAIL_PASS` configurent l'envoi des courriels. `OPENWEATHER_API_KEY` active le service meteo. Ne versionnez jamais de mot de passe, cle privee ou fichier `.env`.

Demarrer l'API :

```powershell
npm run start:dev
```

L'API locale utilise le port `3000` par defaut. La documentation Swagger est disponible sur `http://localhost:3000/api/docs`.

### Configurer et lancer le frontend

Dans un second terminal :

```powershell
Set-Location .\Bibliotheque
npm ci
```

Creer `Bibliotheque/.env.development` avec l'adresse locale de l'API :

```env
VITE_API_URL=http://localhost:3000
```

Puis demarrer Vite :

```powershell
npm run dev
```

Ouvrir l'adresse locale indiquee par Vite, generalement `http://localhost:5173`.

## Commandes utiles

Dans le depot frontend :

```powershell
npm run dev       # serveur local avec rechargement a chaud
npm run build     # verification TypeScript et build de production
npm run lint      # verification ESLint
npm run preview   # previsualiser le build local
npm run deploy    # construire puis publier sur la branche gh-pages
```

Dans le depot backend :

```powershell
npm run start:dev # API en mode developpement
npm run build     # compiler l'API
npm run start:prod
npm test
```

## Deploiement de test

Le frontend est configure pour le chemin GitHub Pages `/Bibliotheque/`. Avant publication, fournir l'URL publique de l'API :

```powershell
$env:VITE_API_URL = 'https://adresse-publique-de-votre-api'
npm run deploy
```

La commande `deploy` lance d'abord le build, puis publie le contenu de `dist` sur la branche `gh-pages`. Dans les parametres GitHub Pages du depot, choisir cette branche et le dossier `/(root)`.

Le service backend doit autoriser l'origine exacte du frontend avec `FRONTEND_ORIGIN`. Pour Render, definir les variables de base de donnees, JWT et services optionnels dans **Environment Variables**; ne jamais mettre de secret dans une variable `VITE_`, car elle est exposee dans le frontend.

La version actuelle peut retourner une erreur 404 si une route interne est rechargee directement sur GitHub Pages. Ouvrir la page d'accueil puis naviguer dans l'application en attendant la correction du routage.

## Securite et donnees

- Utiliser des donnees de test tant que l'environnement de production n'est pas prepare.
- Garder les variables secretes dans des fichiers locaux ignores par Git ou dans le gestionnaire de secrets de l'hebergeur.
- Ne jamais reutiliser une base de production pour des essais.
- La configuration actuelle du backend synchronise le schema TypeORM automatiquement; une configuration par migrations est a mettre en place avant la production.
- Pour la lecture numerique future, ne publier que les fichiers dont la bibliotheque detient les droits de diffusion.

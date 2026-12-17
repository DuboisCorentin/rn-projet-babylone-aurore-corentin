Recipe Diaries in React Native

## Subject

Recipe Diaries est un carnet de recettes multiplateforme (web et mobile) construit avec Expo et React Native. On y parcourt le catalogue de TheMealDB (environ 790 recettes) avec une recherche et des filtres par catégorie et par pays. On peut aussi garder ses recettes favorites avec des notes, et créer ses propres recettes avec une photo et un mode cuisine pas à pas. Les comptes et les données de chaque utilisateur sont gérés avec Firebase (authentification par e-mail et Firestore en temps réel).

**Version web déployée** : https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/

## Members

- **Aurore Divine Mboungou** ([Aurore-MB](https://github.com/Aurore-MB)) : configuration Firebase, favoris annotés (Context partagé, CRUD Firestore `favorites` en temps réel, notes, écran Favoris groupé par catégorie avec une `SectionList`, compteur), animations des favoris et corrections de bugs
- **Corentin Dubois** ([DuboisCorentin](https://github.com/DuboisCorentin)) : authentification (inscription, connexion, déconnexion, écrans protégés), profil utilisateur (CRUD `users` : modification, suppression du compte), navigation (onglets, barre de navigation web), page détail d'une recette du catalogue (statistiques, ingrédients, étapes, animations), bottom sheet, déploiement GitHub Pages
- **Babylone Isshak** ([babyIsk](https://github.com/babyIsk)) : architecture MVC, catalogue (modèle, service TheMealDB, filtres texte / catégories / pays, grille responsive, squelette de chargement), recettes personnelles (CRUD Firestore `recipes` avec photo, page de lecture, mode cuisine), écran de démarrage animé

## Public API used

**TheMealDB** - https://www.themealdb.com/api/json/v1/1

## Collections Firestore

### Favoris - `users/{uid}/favorites/{recipeId}`

Un document par recette mise en favori. L'id du document est l'id de la recette de l'API.

- `title` : string, titre de la recette
- `imageUrl` : string, photo de la recette (URL TheMealDB)
- `category` : string, clé de `RecipeCategory` (ex. `"beef"`)
- `note` : string, facultatif (champ absent s'il n'y a pas de note), 300 caractères max
- `createdAt` : timestamp serveur, fixé à l'ajout

Opérations (`src/services/favorites-service.ts`) :

- **Créer** : cœur du catalogue, `setDoc` avec `serverTimestamp()`.
- **Lire** : écran Favorites, en temps réel avec `onSnapshot`.
- **Modifier** : note personnelle, `updateDoc` ; une note vidée est supprimée avec `deleteField()`.
- **Supprimer** : cœur du catalogue ou de l'écran Favorites, `deleteDoc`.

### Recettes perso - `users/{uid}/recipes/{recipeId}`

Une recette créée par l'utilisateur. L'id du document est généré par Firestore (`addDoc`).

- `title` : string, obligatoire, 1 à 100 caractères
- `imageUrl` : string, facultatif (champ absent s'il n'y a pas de photo). Photo du plat en _data URI_ JPEG base64 (`data:image/jpeg;base64,...`), 900 000 caractères max
- `categories` : array de string, 1 à 14 éléments, clés de `RecipeCategory` (ex. `["beef", "pasta"]`)
- `origin` : string, facultatif (champ absent si non renseigné), 100 caractères max (pays TheMealDB, ex. `"French"`)
- `ingredients` : array de map, 50 max, chaque élément :
  - `name` : string, 100 caractères max
  - `measure` : string, facultatif, 50 caractères max (ex. `"200 g"`, `"2"`)
- `steps` : array de string, 50 max, chaque étape 1000 caractères max (l'ordre du tableau = l'ordre des étapes)
- `createdAt` : timestamp serveur, fixé à la création et non modifiable
- `updatedAt` : timestamp serveur, mis à jour à chaque modification

Opérations (`src/services/personal-recipes-service.ts`) :

- **Créer** : `addDoc` avec `serverTimestamp()`.
- **Lire** : liste triée par `createdAt` décroissant et écran d'une recette, en temps réel avec `onSnapshot`.
- **Modifier** : `updateDoc` ; un champ facultatif vidé (photo, origine) est supprimé avec `deleteField()`.
- **Supprimer** : `deleteDoc` après une confirmation.

Pourquoi la photo est en base64 dans Firestore : Firebase Storage demande le plan payant. La photo est donc réduite (1000 px max) et compressée en JPEG avant l'envoi (`src/services/photo-service.ts`), pour rester sous la limite de 1 Mio d'un document Firestore.

Règles de sécurité (`firestore.rules`) : seul le propriétaire (`request.auth.uid == userId`) peut lire, créer, modifier ou supprimer ses recettes. À la création et à la modification, les règles vérifient aussi les champs autorisés, les types, les tailles maximales, au moins une catégorie, et des dates égales à l'heure du serveur. Les mêmes limites sont dans `RECIPE_LIMITS` (`src/models/personal-recipe.ts`) pour la validation côté application.

### Compte utilisateur - `users/{uid}`

Le profil de l'utilisateur. L'id du document est son uid Firebase Auth.

- `firstname` : string, prénom
- `lastname` : string, nom
- `createdAt` : timestamp serveur, fixé à l'inscription

L'e-mail n'est pas copié dans Firestore : il vient de Firebase Auth. Les règles vérifient seulement que l'utilisateur est le propriétaire du document, pas le type ni la taille de ces champs.

Opérations :

- **Créer** : à l'inscription, après `createUserWithEmailAndPassword`, on crée le document `users/{uid}`. Si cette création échoue, le compte Auth tout juste créé est supprimé pour pouvoir réessayer.
- **Lire** : l'écran Profil affiche le prénom, le nom et l'e-mail.
- **Modifier** : l'écran Profil permet de changer le prénom et le nom (`setDoc` avec `merge`, qui crée le profil s'il n'existe pas).
- **Supprimer** : après avoir redemandé le mot de passe (`reauthenticateWithCredential`), on supprime d'abord les sous-collections `recipes` (`deleteAllPersonalRecipes`, par lots `writeBatch`) et `favorites` (`deleteAllFavorites`), puis le document `users/{uid}`, puis le compte Firebase Auth (`deleteUser`). Firestore ne supprime pas les sous-collections avec leur document parent.

## Fonctionnalités

### Catalog 


### "Catalog" - Catalogue de recettes
`https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/`

Écrans (onglet **Home**) :

- **Home** (`src/app/(tabs)/index.tsx`, URL `/`) : toutes les recettes de TheMealDB (environ 790), recherche texte (titre, catégorie, ingrédients) et filtres combinables par catégorie et par pays, compteur de recettes, squelette animé pendant le chargement, message d'erreur avec « Retry », message quand aucune recette ne correspond.

<img width="900" alt="image" src="https://github.com/user-attachments/assets/092e1e62-e1b8-4c4f-a88d-1bd40defc59b" />
<img width="250" alt="image" src="https://github.com/user-attachments/assets/709e8bb3-e4d5-408f-b5c3-8d620d4e03b4" /> <img width="250" alt="image" src="https://github.com/user-attachments/assets/c290fd0b-5c02-4af3-8f85-2d3d0d2414a5" /> <img width="250" alt="image" src="https://github.com/user-attachments/assets/5cc53ded-e0f4-4870-9cea-4897e43c5a7d" /> <img width="250" alt="image" src="https://github.com/user-attachments/assets/55f721b7-131f-4f2a-804b-bff4af9082b4" />
  
- **Carte d'une recette** (`src/components/recipe-card.tsx`) : un appui ouvre le détail (`/recipes/[id]`), le cœur ajoute ou retire la recette des favoris.

Affichage responsive : grille de 3 colonnes sur ordinateur, 2 sur tablette, liste d'une colonne sur téléphone, selon la largeur de l'écran (`useColumns`, `useWindowDimensions`).

Organisation (MVC) :

- **Modèle** (`src/models/recipe.ts`) : types `Recipe`, `Ingredient`, `RecipeCategory`, `RecipeFilters` et la fonction pure `matchesFilters` (filtre catégories + pays + texte, sans accents ni majuscules), sans React ni `fetch`.
- **Service** (`src/services/recipes-service.ts`) : le seul fichier qui appelle TheMealDB avec `fetch`, teste `response.ok`, type la réponse (`MealResponse`) et la convertit en modèle `Recipe` (`toRecipe`).
- **Hooks** (`use-recipes`, `use-recipe-filters`, `use-areas`, `use-columns`) : l'état du chargement (union `loading | error | success`) avec `reload` pour le bouton « Retry », l'état des filtres et la liste visible qui en découle, la liste des pays, le nombre de colonnes.
- **Composants** (`recipe-card`, `recipe-filters-bar`, `category-tags`, `country-select`, `catalog-skeleton`, `state-message`) : affichage seulement, sans appel à l'API.


### "Mes recettes" - Recettes personnelles
`https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/personal-recipes`

Écrans :

- **My recipes - History and Add** (`src/app/(tabs)/personal-recipes.tsx`) : historique des recettes créées, bouton « Create a recipe », modifier ou supprimer chaque recette (avec confirmation).
  <img width="600" alt="image" src="https://github.com/user-attachments/assets/1ba53a8b-2b76-4441-bb8d-98aef6be5cd7" />
  <img width="250" alt="image" src="https://github.com/user-attachments/assets/b634e0a5-50ba-4fa7-b431-d46472fe2933" />

- **My recipe** (`src/app/personal-recipes/[id]/index.tsx`) : lecture d'une recette (photo, catégories, origine, ingrédients, étapes), mise à jour en temps réel.
  <img width="600" alt="image" src="https://github.com/user-attachments/assets/fda464e9-f317-49ca-a527-c3beb7fc3ce0" />
  <img width="250" alt="image" src="https://github.com/user-attachments/assets/868a7301-fda7-42bf-b27a-aca675a866c6" />

- **New / Edit recipe Form** (`src/app/personal-recipes/new.tsx`, `src/app/personal-recipes/[id]/edit.tsx`) : formulaire de création et de modification, validation (titre et au moins une catégorie), message en cas d'échec d'écriture.
  
  <img width="600" alt="image" src="https://github.com/user-attachments/assets/855d6043-d9cc-41ba-a07f-b8768d407769" />
  <img width="250" alt="image" src="https://github.com/user-attachments/assets/825a3bef-c967-4e9a-953d-ceedf0eec43b" />

- **Mode cuisine** (`src/app/personal-recipes/[id]/cook.tsx`) : les étapes une par une en grand, ingrédients de l'étape, minuteur quand l'étape contient une durée (« 15 min », « 1 h »).

Photo du plat : appareil photo ou galerie sur mobile et tablette, explorateur de fichiers sur le web (`expo-image-picker`), puis compression (`expo-image-manipulator`).


### "Connexion et Inscription"
`https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/personal-recipes/signin` (signin / signup)

- **Signin and Signup** (`src/app/(auth)/signup.tsx`) : Création de comptes avec l'email, le mot de passe et des infos personnelles (nom et prénom). Connexion avec email et mot de passe.
<img width="1920" alt="image" src="https://github.com/user-attachments/assets/109d06ba-beed-4d2a-86b1-fd45bff79924" />
<img width="250" alt="image" src="https://github.com/user-attachments/assets/d744f4d4-732d-4077-b7bb-5c32df60e0cf" />


### "Page de profil"
`https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/personal-recipes/profil`

- **My Account** (`src/app/(tabs)/profil.tsx`) : Affichage des informations de l'utilisateur (nom, prénom, email). Bouton 'Edit' pour modifier son nom et son prénom. Bouton pour supprimer son compte et bouton pour se déconnecter.

Le bouton pour supprimer son compte fait apparaitre un 'bottom sheet' pour entrer son mot de passe avant de valider la suppression.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/0a046b0d-a0e5-4999-8a51-54f2919cab25" />
<img width="250" alt="image" src="https://github.com/user-attachments/assets/07a46657-7cf4-441a-8b2f-e030c011fb72" />



### "Page de détail d'une recette"
`https://duboiscorentin.github.io/rn-projet-babylone-aurore-corentin/personal-recipes/recipes/53151` (recipes/[id] dans le code) 

- **Recipe** (`src/app/recipes/[id].tsx`) : Titre et image de la recette. Tags, Nombre d'ingédients, nombre d'étapes et origine (si présente). Liste déroulante pour la liste d'ingrédients. Liste des étapes.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/1bb9564b-c7cf-40e1-aca3-5f8bdee84ece" />
<img width="250" alt="image" src="https://github.com/user-attachments/assets/06678f8d-6c82-425a-874b-f55bf4723241" />


### "Favoris"

- **Favorites** (`src/app/(tabs)/favorites.tsx`) : toutes les recettes mises en favori, avec leur nombre. Un appui sur la photo ouvre le détail de la recette, le cœur la retire des favoris. Messages de chargement, d'erreur (avec « Retry ») et de liste vide.
- **Note personnelle** (`src/components/favorite-note-modal.tsx`) : une fenêtre permet d'ajouter, de modifier ou d'effacer une note sur chaque favori (300 caractères max).

Comment ça marche :

1. L'utilisateur touche le cœur d'une recette : `toggleFavorite` ajoute le favori, ou le retire s'il existe déjà.
2. Le favori est enregistré dans Firestore, sur le compte de l'utilisateur : il est toujours là après la fermeture de l'application, et sur ses autres appareils.
3. `onSnapshot` prévient l'application du changement : le cœur, la liste et le compteur se mettent à jour tout seuls.

Choix techniques :

- **Context partagé** : le catalogue et l'écran Favorites utilisent la même liste. Sans lui, chaque écran aurait sa propre copie.
- **Copie du titre, de l'image et de la catégorie** dans le favori : la liste s'affiche sans rappeler TheMealDB pour chaque recette.
- **Id de la recette comme id du document** : une recette ne peut pas être deux fois en favori.
- **Deux affichages** : sur téléphone, une `SectionList` groupée par catégorie ; sur tablette et ordinateur, une grille de 2 ou 3 colonnes (`FlatList`), car un groupe par catégorie laissait des espaces vides.
- **Protection contre les doubles clics** : une seule écriture à la fois par recette.
- **Animations** (Reanimated) : apparition et retrait des cartes, compteur, fenêtre de note et boutons.

- <img width="1500" height="802" alt="image" src="https://github.com/user-attachments/assets/de005dda-8e7f-4275-9119-ccac2cc8eec8" />
<img width="645" height="1398" alt="IMG_1909" src="https://github.com/user-attachments/assets/080a9f78-702e-40e8-8376-4bacb4691e07" />



Organisation (MVC) :

- **Modèle** (`src/models/favorite.ts`) : type `Favorite`, création d'un favori à partir d'une recette et regroupement par catégorie, sans React ni Firebase.
- **Service** (`src/services/favorites-service.ts`) : le seul fichier des favoris qui appelle Firestore.
- **Context et hook** (`use-favorites-context`, `use-favorites`) : la liste des favoris et les actions (ajouter, retirer, modifier la note), disponibles dans toute l'application.
- **Composants** (`favorite-card`, `favorite-note-modal`, `favorites-count`, `pressable-scale`) : affichage, sans appel à Firebase.

Organisation (MVC) :

- **Modèles** (`src/models/personal-recipe.ts`, `src/models/cook-mode.ts`) : types et fonctions pures (validation, nettoyage du formulaire, minuteur), sans React ni Firebase.
- **Services** (`src/services/personal-recipes-service.ts`, `src/services/photo-service.ts`) : les seuls fichiers qui appellent Firestore ou les API natives.
- **Hooks** (`use-personal-recipes`, `use-personal-recipe`, `use-recipe-form`, `use-photo-picker`, `use-cook-mode`) : l'état des écrans (union `loading | error | success`), l'abonnement `onSnapshot` au montage et le désabonnement au démontage.
- **Composants** (`personal-recipe-row`, `create-recipe-card`, `confirm-delete-sheet`, `recipe-form`, `photo-field`, `cook-mode-card`, `cook-mode-view`) : affichage seulement, sans appel à Firebase.

### Fonctionnalités en plus (hors barème)

- **Catalogue complet (environ 790 recettes)** : la recherche par nom de TheMealDB est limitée à 25 résultats, on charge donc les recettes des 26 lettres en parallèle avec `Promise.all`.
- **Squelette de chargement animé** sur l'accueil : la forme de la page s'affiche avec un reflet animé pendant le chargement du catalogue.
- **Écran de démarrage animé** : le logo apparaît en tournant puis s'efface en fondu à l'ouverture de l'application.
- **Mode cuisine pas à pas avec minuteur** : une étape à la fois en grand, avec un minuteur quand l'étape indique une durée.
- **Règles Firestore qui vérifient la forme des données** : champs autorisés, types, tailles et `createdAt == request.time`, en plus du propriétaire.
- **Temps réel (`onSnapshot`) sur Mes recettes et le profil** : une modification apparaît tout de suite, sans recharger.
- **Navigation adaptée** : barre de navigation en haut sur le web, onglets en bas sur mobile.
- **Afficher ou masquer le mot de passe** sur les écrans de connexion et d'inscription.

## Utilisation de l'IA

Utilisation de Claude Code pour comprendre les concepts et le fonctionnement de React Native, relire, tester et débugger le code ainsi que pour générer du CSS. Nous l'avons avant tout utilisé comme assistant : plan d'implémentation avec une écriture du code étape par étape, une fois qu'on a tout verifier en posant plusieurs questions et en comprenant ce que Claude va faire, on passe ensuite sur les tests (téléphone et sur le web), et corrections. Nous avons constaté qu'après chaque feature, nous devions tout de meme tester l'application mobile et web de nous meme car, notamment avec l'authentification mise en place, l'IA n'avait pas de visuel sur lesquels s'appuyer (coincé à la page connexion/inscription). 

# ProjetReactNative
Recipe Diaries in React Native

## Subject 
Recipes diaries

## Members 
- **Aurore Divine Mboungou** : managing favorites and recipe detail pages
- **Corentin Dubois** : authentication and user management
- **Babylone Isshak** : recipe catalog and recipe creation

## Public API used 
**TheMealDB** - https://www.themealdb.com/api/json/v1/1

## Collections Firestore

### Favoris — `users/{uid}/favorites/{recipeId}`
Un document par recette mise en favori. L'id du document est l'id de la recette de l'API.
- `isFavorite` : boolean
- `isCooked` : boolean
- `createdAt` : timestamp

### Recettes perso — `users/{uid}/recipes/{recipeId}`
Une recette créée par l'utilisateur. L'id du document est généré par Firestore (`addDoc`).
- `title` : string, obligatoire, 100 caractères max
- `imageUrl` : string ou null (photo de la recette, facultative)
- `categories` : array de string, au moins 1 (ex. `["Beef", "Pasta"]`)
- `origin` : string ou null (pays d'origine, facultatif, ex. `"France"`)
- `ingredients` : array de map, chaque élément :
  - `name` : string, 100 caractères max
  - `quantity` : string, 50 caractères max (ex. `"200 g"`, `"2"`)
- `steps` : array de string, chaque étape 1000 caractères max (l'ordre du tableau = l'ordre des étapes)
- `createdAt` : timestamp
- `updatedAt` : timestamp

### Compte utilisateur — `users/{uid}`
Le profil de l'utilisateur. L'id du document est son uid Firebase Auth.
- `firstName` : string, 50 caractères max
- `lastName` : string, 50 caractères max
- `email` : string (copie de l'e-mail Firebase Auth, pour l'affichage)
- `createdAt` : timestamp
- `updatedAt` : timestamp

Opérations :
- **Créer** : à l'inscription, après `createUserWithEmailAndPassword`, on crée le document `users/{uid}`.
- **Lire** : l'écran Profil affiche le prénom, le nom et l'e-mail.
- **Modifier** : l'écran Profil permet de changer le prénom et le nom (`updateDoc`).
- **Supprimer** : on supprime d'abord les sous-collections (`recipes`, `favorites`, `shopping`), puis le document `users/{uid}`, puis le compte Firebase Auth (`deleteUser`).

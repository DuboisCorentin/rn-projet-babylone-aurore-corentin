import { AppUser } from "@/models/user";
import { FirebaseError } from "firebase/app";
import { EmailAuthProvider, User, createUserWithEmailAndPassword, deleteUser, signOut as firebaseSignOut, onAuthStateChanged, reauthenticateWithCredential, signInWithEmailAndPassword } from "firebase/auth";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { deleteAllFavorites } from "./favorites-service";
import { deleteAllPersonalRecipes } from "./personal-recipes-service";


function toAppUser(user: User): AppUser {
    return {
        userid: user.uid,
        useremail: user.email ?? ""
    };
}

// Terminée quand aucune inscription n'est en cours
let signUpInProgress: Promise<void> = Promise.resolve();

export function subscribeToAuth(
    onChange: (user: AppUser | null) => void,
) {
    return onAuthStateChanged(auth, async () => {
        // Firebase connecte l'user dès la création du compte, avant que son profil existe :
        // on attend la fin de l'inscription, sinon le formulaire disparaît avec son message d'erreur
        await signUpInProgress;
        onChange(auth.currentUser ? toAppUser(auth.currentUser) : null);
    });
}

export async function signUp(email: string, password: string, firstname: string, lastname: string) {
    let endSignUp = () => {};
    signUpInProgress = new Promise((resolve) => { endSignUp = resolve; });

    try {
        const userCreated = await createUserWithEmailAndPassword(auth, email, password); // fonction déjà existance avec Firebase pour créer un compte
        // userCreated contient l'utilisateur qu'on vient de créer dans Firebase, pour ensuite lui ajouter un document relié pour stocker son nom et prénom
        try {
            await setDoc(doc(db, "users", userCreated.user.uid), {
                firstname: firstname,
                lastname: lastname,
                createdAt: serverTimestamp()
            });
        } catch (err) {
            // Le profil n'a pas pu être créé : on supprime le compte qu'on vient de créer pour pouvoir réessayer.
            // Un compte déjà existant ne passe jamais ici : createUserWithEmailAndPassword échoue avant.
            // Si cette suppression échoue aussi, le profil pourra être rempli depuis la page profil.
            await deleteUser(userCreated.user).catch(() => {});
            throw err;
        }
    } finally {
        endSignUp();
    }
}

export async function signIn(email: string, password: string ) {
    await signInWithEmailAndPassword(auth, email, password); // fonction déjà existance avec Firebase pour se connecter
}

export async function signOut() {
    await firebaseSignOut(auth); // fonction signOut qui existe déjà avec Firebase pour se déconnecter
}

export async function deleteAccount(password: string) {
    const user = auth.currentUser; // on recupere l'user actuel

    if (!user || !user.email) { // si le user est vide
        throw new Error("Aucun utilisateur connecté")
    }

    // il faut que l'user rentre son password avant de pouvoir supprimer son compte
    const credentials = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credentials);

    // on supprime d'abord les sous-collections (Firestore ne le fait pas tout seul
    // quand on supprime le document parent) : ici les recettes perso et les favoris
    await deleteAllPersonalRecipes(user.uid);
    await deleteAllFavorites(user.uid);

    // tant que l'user est toujours connecté on supprime le document associé à l'user
    // car si on supprime le compte, la base firestore va nous refuser l'accès 
    await deleteDoc(doc(db, "users", user.uid));

    // ici on delete le compte
    await deleteUser(user);
}

/*
Fonction qui retourne un message d'erreur en fonction du code de la Firebase Error
*/
export function translateErrorMessage(error: unknown): string {
    const code = error instanceof FirebaseError ? error.code: ""; // Si error est bien une FirebaseError alors on récupère son code.

    switch (code) {
        case "auth/invalid-email":
            return "Invalid email";

        case "auth/invalid-credential":
            return "Incorrect email or password";
        
        case "auth/email-already-in-use":
            return "There is already an account with this email";

        case "auth/weak-password":
            return "Weak password: 6 characters minimum";

        case "auth/too-many-requests":
            return "Too many requests. Please try again letter";

        case "auth/missing-password":
            return "Password is needed";

        case "auth/requires-recent-login":
            return "Sign in then try again";
        
        default:
            return "An error has occured";
    }
}


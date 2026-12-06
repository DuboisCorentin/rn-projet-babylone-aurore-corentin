import { AppUser } from "@/models/user";
import { FirebaseError } from "firebase/app";
import { EmailAuthProvider, User, createUserWithEmailAndPassword, deleteUser, signOut as firebaseSignOut, onAuthStateChanged, reauthenticateWithCredential, signInWithEmailAndPassword } from "firebase/auth";
import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";


function toAppUser(user: User): AppUser {
    return {
        userid: user.uid,
        useremail: user.email ?? ""
    };
}

export function subscribeToAuth(
    onChange: (user: AppUser | null) => void,
) {
    return onAuthStateChanged(auth, (user) => 
    onChange(user ? toAppUser(user) : null),
)};

export async function signUp(email: string, password: string, firstname: string, lastname: string) {
    const userCreated = await createUserWithEmailAndPassword(auth, email, password); // fonction déjà existance avec Firebase pour créer un compte
    // userCreated contient l'utilisateur qu'on vient de créer dans Firebase, pour ensuite lui ajouter un document relié pour stocker son nom et prénom
    await setDoc(doc(db, "users", userCreated.user.uid), {
        firstname: firstname,
        lastname: lastname,
        createdAt: serverTimestamp()
    });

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
            return "Email invalide";

        case "auth/invalid-credential":
            return "Email ou mot de passe incorrect";
        
        case "auth/email-already-in-use":
            return "Un compte utilisant cette adresse email existe déjà";

        case "auth/weak-password":
            return "Mot de passe trop court: 6 caractères minimum";

        case "auth/requires-recent-login":
            return "Reconnectez-vous puis réessayer";
        
        default:
            return "Une erreur est survenue";
    }
}


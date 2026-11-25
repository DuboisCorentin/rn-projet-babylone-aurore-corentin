import { AppUser } from "@/models/user";
import { FirebaseError } from "firebase/app";
import { User, createUserWithEmailAndPassword, signOut as firebaseSignOut, onAuthStateChanged, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";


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

export async function signUp(email: string, password: string) {
    await createUserWithEmailAndPassword(auth, email, password); // fonction déjà existance avec Firebase pour créer un compte
}

export async function signIn(email: string, password: string ) {
    await signInWithEmailAndPassword(auth, email, password); // fonction déjà existance avec Firebase pour se connecter
}

export async function signOut() {
    await firebaseSignOut(auth); // fonction signOut qui existe déjà avec Firebase pour se déconnecter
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
        
        default:
            return "Une erreur est survenue";
    }
}


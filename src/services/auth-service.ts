import { AppUser } from "@/models/user";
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




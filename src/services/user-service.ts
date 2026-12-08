import { UserProfile } from "@/models/user";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

export function subscribeToUserProfile(userid: string, onChange: (profile: UserProfile | null) => void) {
  return onSnapshot(doc(db, "users", userid), (snapshot) => { // onSnapshot permet de lire le doc de firebase en temps réel. Donc rappelé à chaque modification
    onChange(snapshot.exists() ? (snapshot.data() as UserProfile) : null);
  });
}

export async function updateUserProfile(userid: string, firstname: string, lastname: string) {
  await updateDoc(doc(db, "users", userid), { firstname: firstname, lastname: lastname });
}
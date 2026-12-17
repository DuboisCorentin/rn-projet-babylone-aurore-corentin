import { UserProfile } from "@/models/user";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export function subscribeToUserProfile(
  userid: string,
  onChange: (profile: UserProfile | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, "users", userid),
    (snapshot) => { // onSnapshot permet de lire le doc de firebase en temps réel. Donc rappelé à chaque modification
      onChange(snapshot.exists() ? (snapshot.data() as UserProfile) : null);
    },
    onError,
  );
}

// merge : modifie seulement ces deux champs, et crée le document s'il n'existe pas
// (updateDoc échouerait pour un compte dont le profil n'a pas pu être créé)
export async function updateUserProfile(userid: string, firstname: string, lastname: string) {
  await setDoc(doc(db, "users", userid), { firstname: firstname, lastname: lastname }, { merge: true });
}

import { useEffect, useState } from "react";

import { UserProfile } from "@/models/user";
import { subscribeToUserProfile } from "@/services/user-service";

// Chaque résultat est rangé avec la clé (utilisateur + tentative) qui l'a produit :
// si on change de compte, le profil de l'ancien compte n'est plus affiché
type KeyedProfile = { key: string; profile: UserProfile | null; error: string };

export function useUser(userid: string | undefined) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<KeyedProfile | null>(null);

  const key = `${userid}:${attempt}`;

  useEffect(() => {
    if (!userid) {
      return; // si on est pas connecté on return
    }
    return subscribeToUserProfile(
      userid,
      (profile) => setResult({ key, profile, error: "" }),
      () => setResult({ key, profile: null, error: "Failed to load your profile" }),
    );
  }, [userid, key]);

  const current = result && result.key === key ? result : null;

  return {
    profile: current?.profile ?? null, // null : pas encore chargé, en erreur ou inexistant
    loading: current === null,
    error: current?.error ?? "",
    retry: () => setAttempt((n) => n + 1),
  };
}

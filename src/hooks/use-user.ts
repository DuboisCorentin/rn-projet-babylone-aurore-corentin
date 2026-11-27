import { UserProfile } from "@/models/user";
import { subscribeToUserProfile } from "@/services/user-service";
import { useEffect, useState } from "react";

export function useUser(userid: string | undefined) {
    const [profile, setProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        if (!userid) {
            return; // si on est pas connecté on return
        }
        return subscribeToUserProfile(userid, setProfile)
    }, [userid]);

    return profile;
}
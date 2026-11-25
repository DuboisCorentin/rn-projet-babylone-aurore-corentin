import { AuthContext, AuthContextValue } from "@/context/auth-context";
import { useContext } from "react";

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth doit être utilisé dans un AuthProvider");
    }
    return context;
}
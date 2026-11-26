import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/services/auth-service";
import { Text, View } from "react-native";

export default function SignUpScreen() {
  return (
    <View>
      <Text>Créer un compte</Text>
      {
        // On appelle notre component avec le texte à afficher sur le bouton submit dans submitLabel, et la fonction a appeler à l'appui sur le bouton
      }
      <AuthForm submitLabel="S'inscire" onSubmit={signUp} />
    </View>
  );
}

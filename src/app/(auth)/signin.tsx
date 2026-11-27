import { AuthForm } from "@/components/auth-form";
import { signIn } from "@/services/auth-service";
import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function SignInScreen() {
  return (
    <View>
      <Text>Se connecter</Text>
      {
        // On appelle notre component avec le texte à afficher sur le bouton submit dans submitLabel, et la fonction a appeler à l'appui sur le bouton
      }
      <AuthForm
        submitLabel="Se connecter"
        onSubmit={signIn} // on appelle la fonction signIn du service
        showNameFields={false} // on ne veut pas afficher les champs noms et prenom pour la connexion
      />
      {
        // On ajoute un Link pour rediriger vers la page de signUp
      }
      <Link href="/signup">Create account</Link>
    </View>
  );
}

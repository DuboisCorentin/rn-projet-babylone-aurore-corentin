import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/services/auth-service";
import { COLORS } from "@/theme/colors";
import { StyleSheet, Text, View } from "react-native";
import { AuthFooter } from "../../components/auth-footer";

export default function SignUpScreen() {
  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Create an account</Text>
        </View>
        {
          // On appelle notre component avec le texte à afficher sur le bouton submit dans submitLabel, et la fonction a appeler à l'appui sur le bouton
        }
        <AuthForm
          submitLabel="Sign up"
          onSubmit={signUp} // on appelle la fonction signUp du service
          showNameFields={true} // on veut afficher les champs noms et prenom
        />
        <AuthFooter
          question="Already have an account ?"
          linkLabel="Sign in !"
          href="/signin"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    flex: 1, // la page prend toute la hauteur de l'écran (sinon elle s'arrête après son contenu)
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingTop: 40,
    marginBottom: 22,
    gap: 8, // espace entre le titre et le sous-titre
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    color: COLORS.ink,
  },
});

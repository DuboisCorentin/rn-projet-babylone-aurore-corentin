import { COLORS } from "@/theme/colors";
import { Href, Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

type AuthFooterProps = {
  question: string; // le texte gris ("No account ?" ou "Already have an account ?")
  linkLabel: string; // le texte du lien en orange ("Sign up !" ou "Sign in !")
  href: Href; // la page vers laquelle le lien redirige ("/signup" ou "/signin")
};

export function AuthFooter({ question, linkLabel, href }: AuthFooterProps) {
  return (
    <View style={styles.footer}>
      <Text style={styles.question}>{question}</Text>
      <Link href={href} style={styles.link}>
        {linkLabel}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: "auto", // pousse le footer tout en bas de la page (comme le bouton Disconnect)
    flexDirection: "row", // question et lien côte à côte
    justifyContent: "center", // centrés horizontalement
    flexWrap: "wrap", // si l'écran est trop étroit, le lien passe à la ligne au lieu de déborder
    gap: 6,
  },
  question: {
    fontSize: 14,
    color: COLORS.grey,
  },
  link: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.orange,
  },
});

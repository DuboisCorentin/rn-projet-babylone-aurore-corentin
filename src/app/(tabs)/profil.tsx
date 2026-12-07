import { InfoRow } from "@/components/info-row";
import { useAuth } from "@/hooks/use-auth";
import { useUser } from "@/hooks/use-user";
import { signOut } from "@/services/auth-service";
import { COLORS } from "@/theme/colors";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function AccountPage() {
  const { user } = useAuth();
  const profile = useUser(user?.userid);
  return (
    <View style={styles.container}>
      <Text style={styles.infosTitle}>My information</Text>
      <InfoRow label="First Name" value={profile?.firstname ?? ""} />
      <InfoRow label="Last Name" value={profile?.lastname ?? ""} />
      <InfoRow label="E-mail" value={user?.useremail ?? ""} />
      <Pressable
        // "pressed" vaut true tant que le doigt est sur le bouton
        style={({ pressed }) => [
          styles.buttonDelete,
          pressed && styles.buttonDeletePressed,
        ]}
      >
        <Text style={styles.buttonDeleteText}>Delete my account</Text>
      </Pressable>
      <Pressable
        // "pressed" vaut true tant que le doigt est sur le bouton
        style={({ pressed }) => [
          styles.buttonDisconnect,
          pressed && styles.buttonDisconnectPressed,
        ]}
        onPress={signOut}
      >
        <Text style={styles.buttonDisconnectText}>Disconnect</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // la page prend toute la hauteur de l'écran (sinon elle s'arrête après son contenu)
    paddingHorizontal: 22,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
  },
  infosTitle: {
    paddingTop: 40,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.ink,
    paddingBottom: 10, // espace entre le titre et le trait de la première InfoRow
  },
  // Bouton de suppression : même famille que Disconnect, mais plus petit et en rouge plus franc
  buttonDelete: {
    marginTop: 20, // espace avec la dernière InfoRow
    paddingVertical: 10, // moins haut que Disconnect (14)
    borderRadius: 12,
    backgroundColor: COLORS.red, // bouton plein
    alignItems: "center",
  },
  buttonDeletePressed: {
    backgroundColor: COLORS.redDark, // rouge plus foncé quand on appuie
  },
  buttonDeleteText: {
    color: COLORS.white, // texte blanc pour être lisible sur le fond rouge
    fontSize: 13, // texte plus petit que Disconnect (15)
    fontWeight: "500",
  },
  buttonDisconnect: {
    marginTop: "auto", // prend tout l'espace libre au-dessus du bouton, ce qui le pousse tout en bas
    padding: 14,
    borderRadius: 14,
    borderWidth: 1, // sans épaisseur, la couleur de bordure ne s'affiche pas
    borderColor: COLORS.pink,
    alignItems: "center",
  },
  buttonDisconnectPressed: {
    backgroundColor: COLORS.pink,
  },
  buttonDisconnectText: {
    color: COLORS.red,
    fontSize: 15,
    fontWeight: "500",
  },
});

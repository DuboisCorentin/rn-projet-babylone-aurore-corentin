import { translateErrorMessage } from "@/services/auth-service";
import { COLORS } from "@/theme/colors";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type AuthFormProps = {
  submitLabel: string; // le texte du Bouton ("Se connecter" ou "S'inscire")
  onSubmit: (email: string, password: string) => Promise<void>; // la fonction que l'on va appeler (signIn ou signUp) en fonction du submitLabel
};

export function AuthForm({ submitLabel, onSubmit }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(
    null,
  ); // Le champ qui a le focus, pour mettre sa bordure en orange

  const submit = async () => {
    setError("");
    setSending(true); // On met le sending à true pour dire que le form est en train d'etre envoyé

    try {
      await onSubmit(email.trim(), password);
    } catch (err) {
      setError(translateErrorMessage(err));
    } finally {
      setSending(false); // on remet le sending à false dans le finally pour que le form ne se bloque jamais en train de charger à l'infini
    }
  };

  // SI il y a une erreur alors on va l'afficher dans un Text qu'on stocke dans displayError pour l'afficher plus tard
  // car on ne peut pas mettre de if dans le JSX
  let displayError = null;
  if (error !== "") {
    displayError = <Text style={styles.error}>{error}</Text>;
  }

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={[
            styles.input,
            focusedField === "email" && styles.inputFocused,
          ]}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          placeholder="vous@exemple.fr"
          placeholderTextColor={COLORS.greyLight}
          keyboardType="email-address" // le clavier du téléphone passe en mode email (donc @, .com etc en evidence)
          autoCapitalize="none" // pas de majuscule automatique pour la première lettre écrite
          autoComplete="email" // Permet de proposer des autofill cohérents avec le champ (ici des mails)
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={[
            styles.input,
            focusedField === "password" && styles.inputFocused,
          ]}
          value={password}
          onChangeText={setPassword}
          onFocus={() => setFocusedField("password")}
          onBlur={() => setFocusedField(null)}
          placeholder="••••••••"
          placeholderTextColor={COLORS.greyLight}
          secureTextEntry={true} // Masque le texte entré dans le champ
        />
      </View>

      {displayError}

      <Pressable
        // style peut être une fonction : "pressed" vaut true tant que le doigt est sur le bouton
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
          sending && styles.buttonDisabled,
        ]}
        onPress={submit} // on submit le form quand on appuie sur le bouton
        disabled={sending} // si le sending est à true (donc quand on appuie car le setSending(true) est dans le submit) alors on disable le bouton
      >
        <Text style={styles.buttonText}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Conteneur du formulaire : espace vertical entre chaque bloc
  form: {
    gap: 18,
  },

  // Un bloc label + champ
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: COLORS.grey,
  },
  input: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    borderRadius: 12,
    fontSize: 15,
    color: COLORS.ink,
    backgroundColor: COLORS.white,
  },
  inputFocused: {
    borderColor: COLORS.orange,
  },

  // Message d'erreur renvoyé par signIn / signUp
  error: {
    fontSize: 13,
    color: COLORS.red,
  },

  // Bouton de submit
  button: {
    padding: 15,
    borderRadius: 14,
    backgroundColor: COLORS.orange,
    alignItems: "center",
  },
  buttonPressed: {
    backgroundColor: COLORS.orangeDark,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "500",
    color: COLORS.white,
  },
});

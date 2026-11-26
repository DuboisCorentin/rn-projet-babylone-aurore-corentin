import { translateErrorMessage } from "@/services/auth-service";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type AuthFormProps = {
  submitLabel: string; // le texte du Bouton ("Se connecter" ou "S'inscire")
  onSubmit: (email: string, password: string) => Promise<void>; // la fonction que l'on va appeler (signIn ou signUp) en fonction du submitLabel
};

export function AuthForm({ submitLabel, onSubmit }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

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
    displayError = <Text>{error}</Text>;
  }

  return (
    <View>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="email@adress.com"
        keyboardType="email-address" // le clavier du téléphone passe en mode email (donc @, .com etc en evidence)
        autoCapitalize="none" // pas de majuscule automatique pour la première lettre écrite
        autoComplete="email" // Permet de proposer des autofill cohérents avec le champ (ici des mails)
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry={true} // Masque le texte entré dans le champ
      />
      {displayError}
      <Pressable
        onPress={submit} // on submit le form quand on appuie sur le bouton
        disabled={sending} // si le sending est à true (donc quand on appuie car le setSending(true) est dans le submit) alors on disable le bouton
      />
    </View>
  );
}

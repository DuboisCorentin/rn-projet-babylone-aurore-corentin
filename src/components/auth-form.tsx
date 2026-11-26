import { translateErrorMessage } from "@/services/auth-service";
import { useState } from "react";
import { TextInput, View } from "react-native";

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
    setSending(true);

    try {
      await onSubmit(email.trim(), password);
    } catch (err) {
      setError(translateErrorMessage(err));
    } finally {
      setSending(false); // dans le finally pour que le form ne se bloque jamais en train de charger à l'infini
    }
  };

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
    </View>
  );
}

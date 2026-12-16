import { translateErrorMessage } from "@/services/auth-service";
import { COLORS } from "@/theme/colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type AuthFormProps = {
  submitLabel: string; // le texte du Bouton ("Se connecter" ou "S'inscire")
  onSubmit: (
    email: string,
    password: string,
    firstname: string,
    lastname: string,
  ) => Promise<void>; // la fonction que l'on va appeler (signIn ou signUp) en fonction du submitLabel
  showNameFields: boolean; // est ce qu'on doit afficher les champs "First Name" et "Last Name" ? (différent pour signup et signin)
};

export function AuthForm({
  submitLabel,
  onSubmit,
  showNameFields,
}: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false); // false = password masqué : true = password révélé
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstname, setFirstName] = useState("");
  const [lastname, setLastName] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [focusedField, setFocusedField] = useState<
    "email" | "password" | "firstname" | "lastname" | null
  >(null); // Le champ qui a le focus, pour mettre sa bordure en orange

  // -------------------- FONCTION SUBMIT ----------------------------
  const submit = async () => {
    setError(""); // On efface l'ancienne erreur

    if (showNameFields) {
      if (firstname.trim() === "") {
        setError("First Name can't be empty");
        return;
      }
      if (lastname.trim() === "") {
        setError("Last Name can't be empty");
        return;
      }
    }

    setSending(true); // On met le sending à true pour dire que le form est en train d'etre envoyé

    try {
      await onSubmit(email.trim(), password, firstname.trim(), lastname.trim()); // on appelle la fonction (soit signIn soit signUp)
    } catch (err) {
      setError(translateErrorMessage(err));
    } finally {
      setSending(false); // on remet le sending à false dans le finally pour que le form ne se bloque jamais en train de charger à l'infini
    }
  };
  // -----------------------------------------------------------------------

  // SI il y a une erreur alors on va l'afficher dans un Text
  // qu'on stocke dans displayError pour l'afficher plus tard
  // car on ne peut pas mettre de if dans le JSX
  let displayError = null;
  if (error !== "") {
    displayError = <Text style={styles.error}>{error}</Text>;
  }

  let displayFirstNameField = null;
  let displayLastNameField = null;

  // Si le showNameFields est true alors on fais des champs
  // FirstName et LastName
  // (quand c'est false ces champs restent à null)
  if (showNameFields) {
    displayFirstNameField = (
      <View style={styles.field}>
        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={[
            styles.input,
            focusedField === "firstname" && styles.inputFocused, // si le setFocusedField a été appelé pour "firstname", alors on applique le style focused à cet élément
          ]}
          value={firstname}
          onChangeText={setFirstName}
          onFocus={() => setFocusedField("firstname")}
          onBlur={() => setFocusedField(null)}
          placeholder="First Name"
          placeholderTextColor={COLORS.greyLight}
          keyboardType="default"
          autoCapitalize="words"
          autoComplete="name-given"
        />
      </View>
    );

    displayLastNameField = (
      <View style={styles.field}>
        <Text style={styles.label}>Last Name</Text>
        <TextInput
          style={[
            styles.input,
            focusedField === "lastname" && styles.inputFocused, // si le setFocusedField a été appelé pour "lastname", alors on applique le style focused à cet élément
          ]}
          value={lastname}
          onChangeText={setLastName}
          onFocus={() => setFocusedField("lastname")}
          onBlur={() => setFocusedField(null)}
          placeholder="Last Name"
          placeholderTextColor={COLORS.greyLight}
          keyboardType="default"
          autoCapitalize="words"
          autoComplete="name-family"
        />
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        {displayFirstNameField}
        {displayLastNameField}
        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={[
            styles.input,
            focusedField === "email" && styles.inputFocused, // si le setFocusedField a été appelé pour "email", alors on applique le style focused à cet élément
          ]}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusedField("email")}
          onBlur={() => setFocusedField(null)}
          placeholder="email@address.com"
          placeholderTextColor={COLORS.greyLight}
          keyboardType="email-address" // le clavier du téléphone passe en mode email (donc @, .com etc en evidence)
          autoCapitalize="none" // pas de majuscule automatique pour la première lettre écrite
          autoComplete="email" // Permet de proposer des autofill cohérents avec le champ (ici des mails)
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Mot de passe</Text>
        <View style={styles.passwordWrapper}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              focusedField === "password" && styles.inputFocused,
            ]}
            value={password}
            onChangeText={setPassword}
            onFocus={() => setFocusedField("password")}
            onBlur={() => setFocusedField(null)}
            placeholder="••••••••"
            placeholderTextColor={COLORS.greyLight}
            secureTextEntry={!showPassword} // Masque le texte entré dans le champ
          />
          <Pressable
            style={styles.passwordToggle}
            hitSlop={8}
            onPress={() => setShowPassword(!showPassword)}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={COLORS.grey}
            />
          </Pressable>
        </View>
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
  passwordWrapper: {
    justifyContent: "center",
  },
  passwordInput: {
    paddingRight: 46, // pour que le texte ne passe pas sous l'icone d'oeil
  },
  passwordToggle: {
    // en React Native tous les éléments sont en position relative par defaut
    // donc position absolute marche ici
    position: "absolute",
    right: 14,
  },
});

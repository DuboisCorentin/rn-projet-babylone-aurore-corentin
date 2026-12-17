import { BottomSheet } from "@/components/bottom-sheet";
import { InfoRow } from "@/components/info-row";
import { StateMessage } from "@/components/state-message";
import { useAuth } from "@/hooks/use-auth";
import { useUser } from "@/hooks/use-user";
import {
  deleteAccount,
  signOut,
  translateErrorMessage,
} from "@/services/auth-service";
import { updateUserProfile } from "@/services/user-service";
import { COLORS } from "@/theme/colors";
import { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSharedValue } from "react-native-reanimated";

const isWeb = Platform.OS === "web";

export default function AccountPage() {
  const { user } = useAuth();
  const { profile, loading: profileLoading, error: profileError, retry: retryProfile } = useUser(user?.userid);

  const isDeleteSheetOpen = useSharedValue(false);
  const [password, setPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteSending, setDeleteSending] = useState(false);

  const [editing, setEditing] = useState(false);
  const [updateFirstName, setUpdateFirstName] = useState("");
  const [updateLastName, setUpdateLastName] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleDelete = async () => {
    setDeleteError("");
    setDeleteSending(true);
    try {
      await deleteAccount(password);
    } catch (err) {
      setDeleteError(translateErrorMessage(err));
    } finally {
      setDeleteSending(false);
    }
  };

  const cancelDelete = () => {
    isDeleteSheetOpen.value = false;
    setPassword("");
    setDeleteError("");
  };

  const startUpdate = () => {
    setUpdateError("");
    setEditing(true);
    setUpdateFirstName(profile?.firstname ?? "");
    setUpdateLastName(profile?.lastname ?? "");
  };

  const cancelUpdate = () => {
    setUpdateError("");
    setEditing(false);
  };

  const handleSaveUpdate = async () => {
    setUpdateError("");

    if (!user) {
      return; // pas d'utilisateur connecté
    }
    if (updateFirstName.trim() === "") {
      setUpdateError("First name can't be empty");
      return;
    }
    if (updateLastName.trim() === "") {
      setUpdateError("Last name can't be empty");
      return;
    }

    setSaving(true); // l'update des infos commence
    try {
      await updateUserProfile(
        user.userid,
        updateFirstName.trim(),
        updateLastName.trim(),
      );
      // onSnapshot (dans useUser) reçoit la modif pour faire la mise à jour des infos
      setEditing(false); // on retire les champs d'editing
    } catch (err) {
      setUpdateError(translateErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  let deleteSection = null;

  deleteSection = (
    <Pressable
      style={({ pressed }) => [
        styles.buttonDelete,
        pressed && styles.buttonDeletePressed,
      ]}
      onPress={() => {
        isDeleteSheetOpen.value = true;
      }}
    >
      <Text style={styles.buttonDeleteText}>Delete my account</Text>
    </Pressable>
  );

  let updateSection = null;

  if (profileError !== "" && !editing) {
    updateSection = <StateMessage variant="error" message={profileError} onRetry={retryProfile} />;
  } else if (!editing) {
    updateSection = (
      <View>
        <InfoRow label="First Name" value={profile?.firstname ?? ""} />
        <InfoRow label="Last Name" value={profile?.lastname ?? ""} />
        <InfoRow label="E-mail" value={user?.useremail ?? ""} />
      </View>
    );
  } else {
    // si editing vaut true
    updateSection = (
      <View style={styles.updateForm}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>First Name</Text>
          <TextInput
            style={styles.input}
            value={updateFirstName}
            onChangeText={setUpdateFirstName}
            placeholder="First Name"
            placeholderTextColor={COLORS.greyLight}
            autoCapitalize="words"
            autoComplete="name-given"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Last Name</Text>
          <TextInput
            style={styles.input}
            value={updateLastName}
            onChangeText={setUpdateLastName}
            placeholder="Last Name"
            placeholderTextColor={COLORS.greyLight}
            autoCapitalize="words"
            autoComplete="name-family"
          />
        </View>
        {/* email pas modifiable donc on le laisse en infoRow */}
        <InfoRow label="E-mail" value={user?.useremail ?? ""} />

        {updateError !== "" && <Text style={styles.error}>{updateError}</Text>}

        <View style={styles.updateButtons}>
          <Pressable
            style={({ pressed }) => [
              styles.buttonCancel,
              pressed && styles.buttonCancelPressed,
            ]}
            onPress={cancelUpdate}
            disabled={saving}
          >
            <Text style={styles.buttonCancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.buttonSave,
              pressed && styles.buttonSavePressed,
              saving && styles.buttonDisabled,
            ]}
            onPress={handleSaveUpdate}
            disabled={saving}
          >
            <Text style={styles.buttonSaveText}>Save</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, isWeb && styles.containerWeb]}>
      <View style={isWeb ? styles.contentWeb : styles.content}>
        <View style={styles.infosHeader}>
          <Text style={styles.infosTitle}>My information</Text>
          {/* Le bouton Edit n'est affiché que hors mode édition */}
          {/* hitSlo permet d'agrandir la hitbox du bouton Edit */}
          {/* ni avant que le profil soit chargé : les champs seraient vides */}
          {!editing && !profileLoading && profileError === "" && (
            <Pressable onPress={startUpdate} hitSlop={8}>
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          )}
        </View>
        {updateSection}
        {deleteSection}
        <Pressable
          // "pressed" vaut true tant que le doigt est sur le bouton
          style={({ pressed }) => [
            styles.buttonDisconnect,
            isWeb && styles.buttonDisconnectWeb,
            pressed && styles.buttonDisconnectPressed,
          ]}
          onPress={signOut}
        >
          <Text style={styles.buttonDisconnectText}>Disconnect</Text>
        </Pressable>
      </View>
      <BottomSheet isOpen={isDeleteSheetOpen} onClose={cancelDelete}>
        <View style={styles.deleteConfirm}>
          <Text style={styles.deleteWarning}>
            This action is permanent. Enter your password to confirm.
          </Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={COLORS.greyLight}
            secureTextEntry={true}
            autoCapitalize="none"
          />
          {deleteError !== "" && (
            <Text style={styles.error}>{deleteError}</Text>
          )}
          <Pressable
            style={({ pressed }) => [
              styles.buttonDelete,
              pressed && styles.buttonDeletePressed,
              deleteSending && styles.buttonDisabled,
            ]}
            onPress={handleDelete}
            disabled={deleteSending}
          >
            <Text style={styles.buttonDeleteText}>Confirm deletion</Text>
          </Pressable>
          <Pressable onPress={cancelDelete} disabled={deleteSending}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </BottomSheet>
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
  content: {
    flex: 1,
  },
  containerWeb: {
    backgroundColor: COLORS.white,
    alignItems: "center",
    paddingTop: 40,
  },
  contentWeb: {
    width: "100%",
    maxWidth: 520,
    paddingHorizontal: 28,
    paddingBottom: 28,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
    boxShadow: `0 4px 20px ${COLORS.shadow}`,
  },
  infosHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 10,
  },
  infosTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.ink,
  },
  editText: {
    fontSize: 14,
    color: COLORS.orange,
  },
  // ----- Mode édition -----
  updateForm: {
    gap: 12, // espace entre chaque champ / bloc
  },
  field: {
    gap: 6, // espace entre le label et le champ
  },
  fieldLabel: {
    fontSize: 12,
    color: COLORS.grey,
  },
  updateButtons: {
    flexDirection: "row", // Cancel et Save côte à côte
    gap: 10,
    paddingTop: 4,
  },
  buttonCancel: {
    flex: 1, // 1 part de la largeur
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
    alignItems: "center",
  },
  buttonCancelPressed: {
    backgroundColor: COLORS.background,
  },
  buttonCancelText: {
    fontSize: 14,
    color: COLORS.ink,
  },
  buttonSave: {
    flex: 1.4, // 1,4 part de la largeur : Save est un peu plus large que Cancel
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.orange,
    alignItems: "center",
  },
  buttonSavePressed: {
    backgroundColor: COLORS.orangeDark,
  },
  buttonSaveText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.white,
  },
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
  buttonDisconnectWeb: {
    marginTop: 12,
  },
  buttonDisconnectPressed: {
    backgroundColor: COLORS.pink,
  },
  buttonDisconnectText: {
    color: COLORS.red,
    fontSize: 15,
    fontWeight: "500",
  },
  deleteConfirm: {
    marginTop: 20,
    gap: 10, // espace entre chaque élément de la confirmation
  },
  deleteWarning: {
    fontSize: 13,
    color: COLORS.greyDark,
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
  error: {
    fontSize: 13,
    color: COLORS.red,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelText: {
    fontSize: 14,
    color: COLORS.grey,
    textAlign: "center",
    paddingVertical: 6,
  },
});

import { useAuth } from "@/hooks/use-auth";
import { useUser } from "@/hooks/use-user";
import { StyleSheet, Text, View } from "react-native";

export default function AccountPage() {
  const { user } = useAuth();
  const profile = useUser(user?.userid);
  return (
    <View style={styles.container}>
      <Text>My Account</Text>
      <Text>
        NOM : {profile?.firstname} {profile?.lastname}
      </Text>
      <Text>Email : {user?.useremail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";

import { AuthProvider } from "@/context/auth-context";
import { FavoritesProvider } from "@/context/use-favorites-context";
import { useAuth } from "@/hooks/use-auth";

export const unstable_settings = { anchor: "(tabs)" };

export default function RootLayout() {
  // Précharge les polices d'icônes avant d'afficher l'app : sur le web,
  // sinon les icônes s'affichent avant que la police soit téléchargée
  const [fontsLoaded, fontError] = useFonts({
    ...FontAwesome.font,
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <FavoritesProvider>
        <Stack screenOptions={{ headerTransparent: false }}>
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false, title: "Recettes" }}
          />
        </Stack>
      </FavoritesProvider>
    </AuthProvider>
  );
}

function RootStack() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return; // TODO : mettre le StateMessage
  }

  return (
    <Stack screenOptions={{ headerTransparent: false }}>
      <Stack.Protected guard={user !== null}>
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false, title: "Recipes" }}
        />
        <Stack.Screen name="recipes/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={user === null}>
        <Stack.Screen name="(auth)/signin" options={{ title: "Sign In" }} />
        <Stack.Screen name="(auth)/signup" options={{ title: "Sign Up" }} />
      </Stack.Protected>
    </Stack>
  );
}

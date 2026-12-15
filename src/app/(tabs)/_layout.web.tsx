import { Image } from "expo-image";
import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { StyleSheet, Text, View } from "react-native";

import { WebNavBarLink } from "@/components/web-navbar-link";
import { COLORS } from "@/theme/colors";

export default function WebTabsLayout() {
  return (
    <Tabs style={styles.root}>
      <TabList style={styles.navbar}>
        <View style={styles.brand}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
          />
          <Text style={styles.brandName}>Recipe Diaries</Text>
        </View>

        <TabTrigger name="index" href="/" asChild>
          <WebNavBarLink label="Home" icon="restaurant" />
        </TabTrigger>
        <TabTrigger name="favorites" href="/favorites" asChild>
          <WebNavBarLink label="Favorites" icon="heart" />
        </TabTrigger>
        <TabTrigger name="personal-recipes" href="/personal-recipes" asChild>
          <WebNavBarLink label="My Recipes" icon="add-circle" />
        </TabTrigger>
        <TabTrigger name="profil" href="/profil" asChild>
          <WebNavBarLink label="My Account" icon="person" />
        </TabTrigger>
      </TabList>

      <TabSlot style={styles.slot} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  // Par défaut, la zone des pages grandit à la hauteur de tout son contenu
  // (flexShrink: 0) : elle dépasse de l'écran et la liste ne peut pas scroller.
  // On la limite à l'espace restant sous la navbar
  slot: {
    flexShrink: 1,
    flexBasis: 0,
    minHeight: 0,
  },
  navbar: {
    height: 68,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 6,
    paddingHorizontal: 32,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    boxShadow: `0 2px 12px ${COLORS.shadow}`,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginRight: "auto",
  },
  logo: {
    width: 36,
    height: 36,
  },
  brandName: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.ink,
  },
});

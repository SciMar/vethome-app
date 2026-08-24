import { Image, StyleSheet, View } from "react-native";
import { spacing } from "../constants/theme";

export default function AppHeader() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/nombre.png")}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: spacing.xs,
    paddingBottom: spacing.xs,
    marginTop: "auto",
  },
  logo: {
    width: 300,
    height: 100,
    opacity: 0.6,
  },
});
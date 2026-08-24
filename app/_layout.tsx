import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

export default function RootLayout() {
  return (
    <View style={styles.root}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen
          name="nueva-mascota"
          options={{ title: "Nueva mascota" }}
        />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

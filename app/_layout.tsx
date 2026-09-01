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
        <Stack.Screen name="nueva-mascota" options={{ headerShown: false }} />
        <Stack.Screen name="evaluar-sintomas" options={{ headerShown: false }} />
        <Stack.Screen name="mascota/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="mascota/editar/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="clinicas" options={{ headerShown: false }} />
        <Stack.Screen name="clinica/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="citas" options={{ headerShown: false }} />
        <Stack.Screen name="nueva-cita" options={{ headerShown: false }} />
        <Stack.Screen name="perfil" options={{ headerShown: false }} />
        <Stack.Screen name="mis-citas-vet" options={{ headerShown: false }} />
        <Stack.Screen name="completar-cita" options={{ headerShown: false }} />
        <Stack.Screen name="calificar" options={{ headerShown: false }} />
<Stack.Screen name="mis-calificaciones" options={{ headerShown: false }} />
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
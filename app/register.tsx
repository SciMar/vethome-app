import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../constants/theme";
import { register, registerVet } from "../services/api";

export default function RegisterScreen() {
  const router = useRouter();
  const [rol, setRol] = useState<"USER" | "VETERINARIAN">("USER");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cedula, setCedula] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!nombre.trim()) {
      Alert.alert("Falta el nombre", "Ingresa tu nombre");
      return;
    }
    if (!apellido.trim()) {
      Alert.alert("Falta el apellido", "Ingresa tu apellido");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Email inválido", "Ingresa un correo válido");
      return;
    }
    if (!password) {
      Alert.alert("Falta la contraseña", "Ingresa una contraseña");
      return;
    }
    if (rol === "VETERINARIAN" && !cedula.trim()) {
      Alert.alert("Falta la cédula", "Ingresa tu número de cédula");
      return;
    }
    if (rol === "VETERINARIAN" && !tarjeta.trim()) {
      Alert.alert(
        "Falta la tarjeta profesional",
        "Ingresa tu tarjeta profesional",
      );
      return;
    }

    setLoading(true);
    try {
      if (rol === "USER") {
        await register(
          `${nombre.trim()} ${apellido.trim()}`,
          email.trim(),
          password,
        );
      } else {
        await registerVet(
          `${nombre.trim()} ${apellido.trim()}`,
          email.trim(),
          password,
          cedula.trim(),
          tarjeta.trim(),
        );
      }
      Alert.alert(
        rol === "USER" ? "¡Cuenta creada!" : "¡Solicitud enviada!",
        rol === "USER"
          ? "Ya puedes iniciar sesión 🐾"
          : "Tu cuenta será revisada y aprobada pronto 🐾",
        [{ text: "OK", onPress: () => router.replace("/") }],
      );
    } catch (error: any) {
      const msg = Array.isArray(error.message)
        ? error.message.join("\n")
        : error.message;
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/fondo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.overlay}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Crea tu cuenta 🐾</Text>

            <View style={styles.rolSelector}>
              <TouchableOpacity
                style={[styles.rolBtn, rol === "USER" && styles.rolBtnActive]}
                onPress={() => setRol("USER")}
              >
                <Text
                  style={[
                    styles.rolBtnText,
                    rol === "USER" && styles.rolBtnTextActive,
                  ]}
                >
                  🐾 Propietario
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.rolBtn,
                  rol === "VETERINARIAN" && styles.rolBtnActive,
                ]}
                onPress={() => setRol("VETERINARIAN")}
              >
                <Text
                  style={[
                    styles.rolBtnText,
                    rol === "VETERINARIAN" && styles.rolBtnTextActive,
                  ]}
                >
                  🩺 Veterinario
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.textLight}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Nombre *"
                placeholderTextColor={colors.textLight}
                value={nombre}
                onChangeText={setNombre}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.textLight}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Apellidos *"
                placeholderTextColor={colors.textLight}
                value={apellido}
                onChangeText={setApellido}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={colors.textLight}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Email *"
                placeholderTextColor={colors.textLight}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={colors.textLight}
                style={styles.icon}
              />
              <TextInput
                style={styles.input}
                placeholder="Contraseña *"
                placeholderTextColor={colors.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? "eye-outline" : "eye-off-outline"}
                  size={20}
                  color={colors.textLight}
                />
              </TouchableOpacity>
            </View>

            {rol === "VETERINARIAN" && (
              <>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="card-outline"
                    size={20}
                    color={colors.textLight}
                    style={styles.icon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Número de cédula *"
                    placeholderTextColor={colors.textLight}
                    value={cedula}
                    onChangeText={setCedula}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="document-outline"
                    size={20}
                    color={colors.textLight}
                    style={styles.icon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Tarjeta profesional *"
                    placeholderTextColor={colors.textLight}
                    value={tarjeta}
                    onChangeText={setTarjeta}
                  />
                </View>
              </>
            )}

            <TouchableOpacity
              style={styles.button}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>
                  {rol === "USER" ? "Registrarme" : "Enviar solicitud"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.link}
              onPress={() => router.replace("/")}
            >
              <Text style={styles.linkText}>
                ¿Ya tienes cuenta?{" "}
                <Text style={styles.linkBold}>Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: {
    flexGrow: 1,
    backgroundColor: "rgba(245, 237, 217, 0.55)",
    justifyContent: "flex-end",
    paddingBottom: 40,
    paddingHorizontal: spacing.lg,
  },
  logoContainer: {
    alignItems: "center",
    paddingTop: 60,
    marginBottom: spacing.lg,
  },
  logo: { width: 400, height: 160 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    padding: spacing.lg,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: spacing.md,
  },
  rolSelector: {
    flexDirection: "row",
    backgroundColor: colors.primaryLight,
    borderRadius: radii.full,
    padding: 4,
    marginBottom: spacing.lg,
    width: "100%",
  },
  rolBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    alignItems: "center",
  },
  rolBtnActive: { backgroundColor: colors.primary },
  rolBtnText: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    fontWeight: "600",
  },
  rolBtnTextActive: { color: "#fff" },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: "#FDFAF5",
    width: "100%",
  },
  icon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    width: "100%",
    marginTop: spacing.sm,
  },
  buttonText: {
    color: "#fff",
    fontSize: fontSizes.md,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  link: {
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  linkText: {
    color: colors.textLight,
    fontSize: fontSizes.sm,
  },
  linkBold: {
    color: colors.primary,
    fontWeight: "bold",
  },
});

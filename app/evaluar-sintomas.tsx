import AppHeader from "../components/AppFooter";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { crearTriage, getMascotas } from "../services/api";

type Mascota = {
  id: string;
  nombre: string;
  especie: string;
};

type ResultadoTriage = {
  nivel_urgencia: string;
  recomendacion: string;
  esEmergencia?: boolean;
};

const especieEmoji: Record<string, string> = {
  perro: "🐶",
  gato: "🐱",
  ave: "🐦",
  conejo: "🐰",
  roedor: "🐹",
  serpiente: "🐍",
};

export default function EvaluarSintomasScreen() {
  const router = useRouter();
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState<Mascota | null>(null);
  const [sintomas, setSintomas] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMascotas, setLoadingMascotas] = useState(true);
  const [resultado, setResultado] = useState<ResultadoTriage | null>(null);

  useFocusEffect(
    useCallback(() => {
      cargarMascotas();
      setResultado(null);
      setSintomas("");
      setMascotaSeleccionada(null);
    }, [])
  );

  const cargarMascotas = async () => {
    try {
      const data = await getMascotas();
      setMascotas(data);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoadingMascotas(false);
    }
  };

  const handleEvaluar = async () => {
    if (!mascotaSeleccionada) {
      Alert.alert("Selecciona una mascota", "¿Para cuál mascota es la consulta?");
      return;
    }
    if (!sintomas.trim() || sintomas.trim().length < 10) {
      Alert.alert("Describe los síntomas", "Por favor describe con más detalle lo que está pasando");
      return;
    }

    setLoading(true);
    setResultado(null);
    try {
      const data = await crearTriage({
        mascotaId: mascotaSeleccionada.id,
        sintomas: sintomas.trim(),
      });
      setResultado(data.resultado || data);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const urgenciaColor = (nivel: string) => {
  if (nivel === "ALTA") return "#E53E3E";
  if (nivel === "MEDIA") return "#DD6B20";
  return "#38A169";
};

  return (
    <ImageBackground
      source={require("../assets/images/fondo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Evaluar síntomas</Text>
          <View style={{ width: 24 }} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Seleccionar mascota */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>¿Para cuál mascota? *</Text>

              {loadingMascotas ? (
                <ActivityIndicator color={colors.primary} />
              ) : mascotas.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No tienes mascotas registradas</Text>
                  <TouchableOpacity
                    style={styles.btnAgregar}
                    onPress={() => router.push("/nueva-mascota" as any)}
                  >
                    <Text style={styles.btnAgregarText}>+ Agregar mascota</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.mascotaGrid}>
                  {mascotas.map((m) => (
                    <TouchableOpacity
                      key={m.id}
                      style={[
                        styles.mascotaBtn,
                        mascotaSeleccionada?.id === m.id && styles.mascotaBtnActive,
                      ]}
                      onPress={() => setMascotaSeleccionada(m)}
                    >
                      <Text style={styles.mascotaEmoji}>
                        {especieEmoji[m.especie.toLowerCase()] || "🐾"}
                      </Text>
                      <Text
                        style={[
                          styles.mascotaNombre,
                          mascotaSeleccionada?.id === m.id && styles.mascotaNombreActive,
                        ]}
                        numberOfLines={1}
                      >
                        {m.nombre}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Síntomas */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>¿Qué síntomas tiene? *</Text>
              <Text style={styles.cardSubtitle}>
                Describe con detalle lo que observas: comportamiento, tiempo que lleva así, otros signos.
              </Text>
              <View style={styles.textAreaWrapper}>
                <TextInput
                  style={styles.textArea}
                  placeholder="Ej: Lleva 2 días sin comer, está decaído y tiene vómitos ocasionales..."
                  placeholderTextColor={colors.textLight}
                  value={sintomas}
                  onChangeText={setSintomas}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />
              </View>

              <TouchableOpacity
                style={[styles.button, loading && { opacity: 0.7 }]}
                onPress={handleEvaluar}
                disabled={loading}
              >
                {loading ? (
                  <View style={styles.buttonLoading}>
                    <ActivityIndicator color="#fff" size="small" />
                    <Text style={styles.buttonText}>Analizando...</Text>
                  </View>
                ) : (
                  <View style={styles.buttonContent}>
                    <Ionicons name="analytics-outline" size={20} color="#fff" />
                    <Text style={styles.buttonText}>Evaluar síntomas</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Resultado */}
            {resultado && (
  <View style={styles.resultadoCard}>
    {/* Emergencia */}
    {resultado.nivel_urgencia === "ALTA" && (
      <View style={styles.emergenciaBanner}>
        <Ionicons name="warning" size={20} color="#fff" />
        <Text style={styles.emergenciaText}>
          ¡URGENCIA ALTA! Lleva tu mascota al veterinario de inmediato
        </Text>
      </View>
    )}

    {/* Urgencia */}
    <View style={styles.urgenciaRow}>
      <Text style={styles.resultadoLabel}>Nivel de urgencia</Text>
      <View
        style={[
          styles.urgenciaBadge,
          { backgroundColor: urgenciaColor(resultado.nivel_urgencia) },
        ]}
      >
        <Text style={styles.urgenciaText}>{resultado.nivel_urgencia}</Text>
      </View>
    </View>

    {/* Recomendación */}
    <View style={styles.seccion}>
      <Text style={styles.seccionTitle}>✅ Recomendación</Text>
      <Text style={styles.itemText}>{resultado.recomendacion}</Text>
    </View>

    <Text style={styles.disclaimer}>
      * Esta evaluación es orientativa y no reemplaza la consulta con un veterinario profesional.
    </Text>
  </View>
)}
          </ScrollView>
        </KeyboardAvoidingView>

        <AppHeader />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(245, 237, 217, 0.55)",
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.primaryDark,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    gap: spacing.md,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  cardTitle: {
    fontSize: fontSizes.md,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  cardSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  emptyContainer: { alignItems: "center", paddingVertical: spacing.md },
  emptyText: { fontSize: fontSizes.sm, color: colors.textLight, marginBottom: spacing.sm },
  btnAgregar: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  btnAgregarText: { color: colors.primary, fontWeight: "600", fontSize: fontSizes.sm },
  mascotaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  mascotaBtn: {
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FDFAF5",
    minWidth: 80,
  },
  mascotaBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  mascotaEmoji: { fontSize: 28, marginBottom: 4 },
  mascotaNombre: {
    fontSize: fontSizes.xs,
    color: colors.text,
    fontWeight: "600",
    textAlign: "center",
  },
  mascotaNombreActive: { color: "#fff" },
  textAreaWrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: "#FDFAF5",
    minHeight: 120,
  },
  textArea: {
    fontSize: fontSizes.md,
    color: colors.text,
    minHeight: 100,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  buttonLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  buttonText: {
    color: "#fff",
    fontSize: fontSizes.md,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  resultadoCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  emergenciaBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E53E3E",
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  emergenciaText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: fontSizes.sm,
    flex: 1,
  },
  urgenciaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  resultadoLabel: {
    fontSize: fontSizes.sm,
    fontWeight: "600",
    color: colors.text,
  },
  urgenciaBadge: {
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  urgenciaText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: fontSizes.sm,
  },
  seccion: { marginBottom: spacing.md },
  seccionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  itemRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  bullet: {
    color: colors.primary,
    fontWeight: "bold",
    fontSize: fontSizes.md,
  },
  itemText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.text,
    lineHeight: 20,
  },
  disclaimer: {
    fontSize: fontSizes.xs,
    color: colors.textLight,
    fontStyle: "italic",
    marginTop: spacing.sm,
    lineHeight: 18,
  },
});
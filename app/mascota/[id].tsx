import AppHeader from "../../components/AppFooter";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../../constants/theme";
import { deleteMascota, getMascota, getHistoriaMedica } from "../../services/api";

type Mascota = {
  id: string;
  nombre: string;
  especie: string;
  raza?: string;
  fechaNacimiento?: string;
  peso?: number;
};

type HistoriaMedica = {
  vacunas?: string;
  alergias?: string;
  condiciones?: string;
  notas?: string;
};

const especieEmoji: Record<string, string> = {
  perro: "🐶",
  gato: "🐱",
  ave: "🐦",
  conejo: "🐰",
  roedor: "🐹",
  serpiente: "🐍",
};

const calcularEdad = (fechaNacimiento: string): string => {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  const meses =
    (hoy.getFullYear() - nacimiento.getFullYear()) * 12 +
    (hoy.getMonth() - nacimiento.getMonth());
  if (meses < 12) return `${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? "1 año" : `${anios} años`;
};

export default function DetalleMascotaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [mascota, setMascota] = useState<Mascota | null>(null);
  const [historia, setHistoria] = useState<HistoriaMedica | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [mascotaData, historiaData] = await Promise.all([
        getMascota(id),
        getHistoriaMedica(id),
      ]);
      setMascota(mascotaData);
      setHistoria(historiaData);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = () => {
    Alert.alert(
      "Eliminar mascota",
      `¿Seguro que quieres eliminar a ${mascota?.nombre}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMascota(id);
              router.back();
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <ImageBackground
        source={require("../../assets/images/fondo.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={colors.primary} style={{ flex: 1 }} />
        </View>
      </ImageBackground>
    );
  }

  if (!mascota) return null;

  const emoji = especieEmoji[mascota.especie.toLowerCase()] || "🐾";

  return (
    <ImageBackground
      source={require("../../assets/images/fondo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detalle</Text>
          <TouchableOpacity onPress={() => router.push(`/mascota/editar/${id}` as any)}>
            <Ionicons name="create-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Avatar y nombre */}
          <View style={styles.card}>
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={styles.nombre}>{mascota.nombre}</Text>
            <Text style={styles.especie}>
              {mascota.especie.charAt(0).toUpperCase() + mascota.especie.slice(1)}
              {mascota.raza ? ` · ${mascota.raza}` : ""}
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="calendar-outline" size={22} color={colors.primary} />
                <Text style={styles.infoLabel}>Edad</Text>
                <Text style={styles.infoValor}>
                  {mascota.fechaNacimiento ? calcularEdad(mascota.fechaNacimiento) : "N/D"}
                </Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoItem}>
                <Ionicons name="barbell-outline" size={22} color={colors.primary} />
                <Text style={styles.infoLabel}>Peso</Text>
                <Text style={styles.infoValor}>
                  {mascota.peso ? `${mascota.peso} kg` : "N/D"}
                </Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoItem}>
                <Ionicons name="paw-outline" size={22} color={colors.primary} />
                <Text style={styles.infoLabel}>Raza</Text>
                <Text style={styles.infoValor} numberOfLines={2}>
                  {mascota.raza || "N/D"}
                </Text>
              </View>
            </View>
          </View>

          {/* Fecha nacimiento */}
          {mascota.fechaNacimiento && (
            <View style={styles.fechaCard}>
              <Ionicons name="gift-outline" size={20} color={colors.primary} />
              <Text style={styles.fechaText}>
                Nacimiento:{" "}
                {new Date(mascota.fechaNacimiento).toLocaleDateString("es-CO", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </Text>
            </View>
          )}

          {/* Historia médica */}
          <View style={styles.seccionHeader}>
            <Text style={styles.seccionTitulo}>🏥 Historia médica</Text>
          </View>

          {!historia ? (
            <View style={styles.historiaVacia}>
              <Ionicons name="document-outline" size={32} color="#ccc" />
              <Text style={styles.historiaVaciaTexto}>
                Sin historia médica registrada
              </Text>
            </View>
          ) : (
            <View style={styles.historiaCard}>
              {[
                { label: '💉 Vacunas',            valor: historia.vacunas },
                { label: '⚠️ Alergias',           valor: historia.alergias },
                { label: '🩺 Condiciones previas', valor: historia.condiciones },
                { label: '📝 Notas',               valor: historia.notas },
              ].map(({ label, valor }) =>
                valor ? (
                  <View key={label} style={styles.historiaFila}>
                    <Text style={styles.historiaLabel}>{label}</Text>
                    <Text style={styles.historiaValor}>{valor}</Text>
                  </View>
                ) : null
              )}
            </View>
          )}

          {/* Eliminar */}
          <TouchableOpacity style={styles.btnEliminar} onPress={handleEliminar}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
            <Text style={styles.btnEliminarText}>Eliminar mascota</Text>
          </TouchableOpacity>
        </ScrollView>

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
  scrollContent: { paddingBottom: 60 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    padding: spacing.xl,
    alignItems: "center",
    marginBottom: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  emoji: { fontSize: 72, marginBottom: spacing.sm },
  nombre: {
    fontSize: fontSizes.xl,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  especie: { fontSize: fontSizes.md, color: colors.textLight },
  infoCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  infoItem: { alignItems: "center", flex: 1, gap: 4 },
  infoLabel: { fontSize: fontSizes.xs, color: colors.textLight, fontWeight: "600" },
  infoValor: {
    fontSize: fontSizes.sm,
    color: colors.text,
    fontWeight: "bold",
    textAlign: "center",
  },
  infoDivider: { width: 1, height: 40, backgroundColor: colors.border },
  fechaCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  fechaText: { fontSize: fontSizes.sm, color: colors.text, fontWeight: "600" },
  seccionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  seccionTitulo: {
    fontSize: fontSizes.md,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  historiaVacia: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  historiaVaciaTexto: {
    fontSize: fontSizes.sm,
    color: "#aaa",
  },
  historiaCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: spacing.md,
  },
  historiaFila: {
    borderBottomWidth: 1,
    borderBottomColor: "#f0e8d8",
    paddingBottom: spacing.sm,
  },
  historiaLabel: {
    fontSize: fontSizes.xs,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: 4,
  },
  historiaValor: {
    fontSize: fontSizes.sm,
    color: colors.text,
    lineHeight: 20,
  },
  btnEliminar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  btnEliminarText: {
    color: colors.error,
    fontSize: fontSizes.md,
    fontWeight: "600",
  },
});
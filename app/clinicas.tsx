import AppHeader from "../components/AppFooter";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Slider from "@react-native-community/slider";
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
import * as Location from "expo-location";
import { colors, fontSizes, radii, spacing } from "../constants/theme";
import { getClinicasCercanas } from "../services/api";

type Clinica = {
  id: string;
  nombre: string;
  direccion: string;
  telefono?: string;
  distancia_km?: number;
  vets?: { id: string; nombre: string }[];
};

export default function ClinicasScreen() {
  const router = useRouter();
  const [radio, setRadio] = useState(10);
  const [clinicas, setClinicas] = useState<Clinica[]>([]);
  const [loading, setLoading] = useState(true);
  const [ubicacionError, setUbicacionError] = useState(false);

  useEffect(() => {
    cargarClinicas();
  }, []);

  const cargarClinicas = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setUbicacionError(true);
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const data = await getClinicasCercanas(
        loc.coords.latitude,
        loc.coords.longitude,
        radio
      );
      setClinicas(data);
    } catch (error: any) {
      Alert.alert("Error", error.message);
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
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Clínicas cercanas</Text>
          <TouchableOpacity onPress={cargarClinicas}>
            <Ionicons name="refresh-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Slider de radio */}
<View style={styles.sliderContainer}>
  <Text style={styles.sliderLabel}>
    Radio de búsqueda: <Text style={styles.sliderValor}>{radio} km</Text>
  </Text>
  <Slider
    style={{ width: "100%", height: 40 }}
    minimumValue={1}
    maximumValue={50}
    step={1}
    value={radio}
    onValueChange={(val) => setRadio(val)}
    onSlidingComplete={() => cargarClinicas()}
    minimumTrackTintColor={colors.primary}
    maximumTrackTintColor={colors.border}
    thumbTintColor={colors.primary}
  />
</View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Buscando clínicas cercanas...</Text>
          </View>
        ) : ubicacionError ? (
          <View style={styles.centered}>
            <Ionicons name="location-outline" size={48} color={colors.textLight} />
            <Text style={styles.errorTitle}>Ubicación no disponible</Text>
            <Text style={styles.errorText}>
              Activa los permisos de ubicación para ver clínicas cercanas
            </Text>
            <TouchableOpacity style={styles.btnReintentar} onPress={cargarClinicas}>
              <Text style={styles.btnReintentarText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : clinicas.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons name="business-outline" size={48} color={colors.textLight} />
            <Text style={styles.errorTitle}>Sin clínicas cercanas</Text>
            <Text style={styles.errorText}>
              No encontramos clínicas en un radio de 10 km
            </Text>
            <TouchableOpacity style={styles.btnReintentar} onPress={cargarClinicas}>
              <Text style={styles.btnReintentarText}>Ampliar búsqueda</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Text style={styles.resultados}>
              {clinicas.length} clínica{clinicas.length !== 1 ? "s" : ""} encontrada{clinicas.length !== 1 ? "s" : ""}
            </Text>

            {clinicas.map((clinica) => (
              <TouchableOpacity
                key={clinica.id}
                style={styles.card}
                onPress={() => router.push(`/clinica/${clinica.id}` as any)}
              >
                <View style={styles.cardLeft}>
                  <Text style={styles.cardEmoji}>🏥</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardNombre}>{clinica.nombre}</Text>
                  <Text style={styles.cardDireccion}>{clinica.direccion}</Text>
                  {clinica.telefono && (
                    <Text style={styles.cardTelefono}>
                      <Ionicons name="call-outline" size={12} color={colors.textLight} />{" "}
                      {clinica.telefono}
                    </Text>
                  )}
                  {clinica.distancia_km !== undefined && (
                    <View style={styles.distanciaRow}>
                      <Ionicons name="location-outline" size={14} color={colors.primary} />
                      <Text style={styles.distanciaText}>
                        {clinica.distancia_km.toFixed(1)} km
                      </Text>
                    </View>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.border} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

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
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  loadingText: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: spacing.sm,
  },
  errorTitle: {
    fontSize: fontSizes.md,
    fontWeight: "bold",
    color: colors.text,
  },
  errorText: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  btnReintentar: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  btnReintentarText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: fontSizes.sm,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  resultados: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardLeft: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  cardEmoji: { fontSize: 24 },
  cardInfo: { flex: 1 },
  cardNombre: {
    fontSize: fontSizes.md,
    fontWeight: "bold",
    color: colors.text,
  },
  cardDireccion: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: 2,
  },
  cardTelefono: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: 2,
  },
  distanciaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  distanciaText: {
    fontSize: fontSizes.xs,
    color: colors.primary,
    fontWeight: "600",
  },

  sliderContainer: {
  backgroundColor: "rgba(255,255,255,0.95)",
  borderRadius: radii.lg,
  padding: spacing.md,
  marginBottom: spacing.md,
},
sliderLabel: {
  fontSize: fontSizes.sm,
  color: colors.text,
  fontWeight: "600",
},
sliderValor: {
  color: colors.primary,
  fontWeight: "bold",
},
});
import AppHeader from "../components/AppFooter";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../constants/theme";
import { getMascotas, logout } from "../services/api";

type Mascota = {
  id: string;
  nombre: string;
  especie: string;
  raza?: string;
  fechaNacimiento?: string;
  peso?: number;
};

const especieIcon = (especie: string) => {
  const iconos: Record<string, string> = {
    perro: "🐶",
    gato: "🐱",
    ave: "🐦",
    conejo: "🐰",
    roedor: "🐹",
    serpiente: "🐍",
  };
  return iconos[especie.toLowerCase()] || "🐾";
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

export default function HomeScreen() {
  const { userId, nombre, role } = useLocalSearchParams<{
    userId: string;
    nombre: string;
    role: string;
  }>();
  const router = useRouter();
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const cargarMascotas = async () => {
    try {
      const data = await getMascotas();
      console.log("mascotas:", JSON.stringify(data));
      setMascotas(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
  useCallback(() => {
    if (role === "USER") {
      setLoading(true);
      cargarMascotas();
    } else {
      setLoading(false);
    }
  }, [role])
);

  const iniciales = nombre?.slice(0, 2).toUpperCase() || "VH";

  return (
    <ImageBackground
      source={require("../assets/images/fondo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.saludo}>Hola, {nombre} 👋</Text>
            <Text style={styles.rol}>
              {role === "USER"
                ? "Dueño de mascotas"
                : role === "VETERINARIAN"
                  ? "Veterinario"
                  : "Administrador"}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.avatar} onPress={() => router.push('/perfil' as any)}>
            <Text style={styles.avatarText}>{iniciales}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                if (role === "USER") {
                  setRefreshing(true);
                  cargarMascotas();
                }
              }}
            />
          }
        >
          {/* Dashboard USER */}
          {role === "USER" && (
            <>
              <Text style={styles.sectionTitle}>Accesos rápidos</Text>
              <View style={styles.quickGrid}>
                <TouchableOpacity style={styles.quickCard} onPress={() => router.push("/evaluar-sintomas" as any)}>
                  <Text style={styles.quickEmoji}>🩺</Text>
                  <Text style={styles.quickLabel}>Evaluar síntomas</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickCard} onPress={() => router.push("/clinicas" as any)}>
                  <Text style={styles.quickEmoji}>📍</Text>
                  <Text style={styles.quickLabel}>Clínicas</Text>
                </TouchableOpacity>
                <TouchableOpacity
  style={styles.quickCard}
  onPress={() => router.push('/citas' as any)}
>
  <Text style={styles.quickEmoji}>📅</Text>
  <Text style={styles.quickLabel}>Mis citas</Text>
</TouchableOpacity>
              </View>

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Mis mascotas</Text>
                <TouchableOpacity onPress={() => router.push({ pathname: "/nueva-mascota", params: { userId }, }) }>
                  <Text style={styles.sectionLink}>+ Agregar</Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                  style={{ marginTop: 40 }}
                />
              ) : mascotas.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyEmoji}>🐾</Text>
                  <Text style={styles.emptyText}>Aún no tienes mascotas</Text>
                  <Text style={styles.emptySubtext}>
                    Toca + Agregar para añadir una
                  </Text>
                </View>
              ) : (
                mascotas.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.card}
                    onPress={() =>
                      router.push({
                        pathname: "/mascota/[id]" as any,
                        params: { id: item.id },
                      })
                    }
                  >
                    <View style={styles.cardLeft}>
                      <Text style={styles.cardEmoji}>
                        {especieIcon(item.especie)}
                      </Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardNombre}>{item.nombre}</Text>
                      <Text style={styles.cardDetalle}>
                        {item.especie.charAt(0).toUpperCase() +
                          item.especie.slice(1)}
                        {item.raza ? ` · ${item.raza}` : ""}
                      </Text>
                      <Text style={styles.cardDetalle}>
                        {item.fechaNacimiento
                          ? calcularEdad(item.fechaNacimiento)
                          : "Edad n/d"}
                        {item.peso ? ` · ${item.peso} kg` : ""}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={colors.border}
                    />
                  </TouchableOpacity>
                ))
              )}
            </>
          )}

          {/* Dashboard VETERINARIAN */}
          {role === "VETERINARIAN" && (
            <>
              <View style={styles.badgePendiente}>
                <Ionicons name="time-outline" size={18} color="#fff" />
                <Text style={styles.badgeText}>
                  Cuenta en revisión — pendiente de aprobación
                </Text>
              </View>
              <Text style={styles.sectionTitle}>Mi panel</Text>
              <View style={styles.quickGrid}>
                <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/mis-citas-vet' as any)}
>
                  <Text style={styles.quickEmoji}>📅</Text>
                  <Text style={styles.quickLabel}>Mis citas</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickCard} onPress={() => router.push('/mis-calificaciones' as any)}>
                  <Text style={styles.quickEmoji}>⭐</Text>
                  <Text style={styles.quickLabel}>Calificaciones</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Dashboard SUPER_ADMIN */}
          {role === "SUPER_ADMIN" && (
            <>
              <Text style={styles.sectionTitle}>Panel de administración</Text>
              <View style={styles.quickGrid}>
                <TouchableOpacity style={styles.quickCard}>
                  <Text style={styles.quickEmoji}>✅</Text>
                  <Text style={styles.quickLabel}>Aprobar vets</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickCard}>
                  <Text style={styles.quickEmoji}>👥</Text>
                  <Text style={styles.quickLabel}>Usuarios</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickCard}>
                  <Text style={styles.quickEmoji}>🏥</Text>
                  <Text style={styles.quickLabel}>Clínicas</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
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
    backgroundColor: "rgba(245, 237, 217, 0.30)",
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  saludo: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.primaryDark,
  },
  rol: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: fontSizes.sm,
  },
  logoutBtn: { padding: spacing.xs },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: "bold",
    color: colors.primaryDark,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sectionLink: {
    fontSize: fontSizes.sm,
    color: colors.primary,
    fontWeight: "600",
  },
  quickGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  quickCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  quickEmoji: { fontSize: 28, marginBottom: spacing.xs },
  quickLabel: {
    fontSize: fontSizes.xs,
    color: colors.text,
    fontWeight: "600",
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.card,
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
  cardDetalle: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  emptyEmoji: { fontSize: 48, marginBottom: spacing.md },
  emptyText: {
    fontSize: fontSizes.md,
    color: colors.text,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: fontSizes.sm,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  badgePendiente: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  badgeText: {
    color: "#fff",
    fontSize: fontSizes.sm,
    fontWeight: "600",
    flex: 1,
  },
});

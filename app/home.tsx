import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { getMascotas, logout } from "../services/api";

type Mascota = {
  id: string;
  nombre: string;
  especie: string;
  raza?: string;
  edad?: number;
  peso?: number;
};

export default function HomeScreen() {
  const { userId, nombre } = useLocalSearchParams<{
    userId: string;
    nombre: string;
  }>();
  const router = useRouter();
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

    const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const cargarMascotas = async () => {
    try {
      const data = await getMascotas(userId);
      setMascotas(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarMascotas();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2d6a4f" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
            <View style={styles.header}>
        <View>
          <Text style={styles.saludo}>Hola, {nombre} 👋</Text>
          <Text style={styles.titulo}>Tus mascotas</Text>
        </View>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Salir</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={mascotas}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              cargarMascotas();
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.vacio}>
            Aún no tienes mascotas registradas 🐾
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nombreMascota}>
              {item.especie === "perro"
                ? "🐶"
                : item.especie === "gato"
                  ? "🐱"
                  : "🐾"}{" "}
              {item.nombre}
            </Text>
            <Text style={styles.detalle}>
              {item.raza || "Sin raza"} ·{" "}
              {item.edad ? `${item.edad} meses` : "Edad n/d"}
              {item.peso ? ` · ${item.peso} kg` : ""}
            </Text>
          </View>
        )}
      />
            <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push({ pathname: '/nueva-mascota', params: { userId } })}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
      
    </View>

    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#f7f7f7",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  saludo: {
    fontSize: 16,
    color: "#666",
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#2d6a4f",
  },
  vacio: {
    textAlign: "center",
    color: "#999",
    marginTop: 40,
    fontSize: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  nombreMascota: {
    fontSize: 18,
    fontWeight: "600",
  },
  detalle: {
    color: "#666",
    marginTop: 4,
  },

    fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    backgroundColor: '#2d6a4f',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
  },

    header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',

  },
  logout: {
    color: '#c1121f',
    fontWeight: '600',
    fontSize: 15,
  },
});

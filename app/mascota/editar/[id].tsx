import AppHeader from "../../../components/AppFooter";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../../../constants/theme";
import { getMascota, updateMascota } from "../../../services/api";

const RAZAS: Record<string, string[]> = {
  perro: [
    "Criollo","Labrador Retriever","Golden Retriever","Pastor Alemán","Bulldog Francés",
    "Poodle","Beagle","Rottweiler","Boxer","Dachshund","Chihuahua","Shih Tzu","Pomerania",
    "Schnauzer","Border Collie","Cocker Spaniel","Pitbull","Doberman","Husky Siberiano",
    "Gran Danés","Maltés","Yorkshire Terrier","Bichón Frisé","Akita","Shar Pei","Otra",
  ],
  gato: [
    "Criollo","Persa","Siamés","Maine Coon","Bengalí","Ragdoll","British Shorthair",
    "Abisinio","Sphynx","Scottish Fold","Birmano","Angora","Ruso Azul","Noruego del Bosque","Otra",
  ],
  ave: [
    "Criollo","Canario","Periquito","Agaporni","Cacatúa","Loro Amazónico",
    "Guacamayo","Ninfas","Cotorra","Pájaro del Sol","Otra",
  ],
  conejo: [
    "Criollo","Holland Lop","Mini Rex","Angora","Lionhead","Dutch",
    "Flemish Giant","Rex","Californiano","Otra",
  ],
  roedor: [
    "Criollo","Hámster Sirio","Hámster Enano","Cobayo (Cuy)","Chinchilla",
    "Rata Doméstica","Ratón Doméstico","Jerbo","Erizo Africano","Otra",
  ],
  serpiente: [
    "Boa Constrictor","Pitón Bola","Pitón Reticulada","Maíz",
    "Rey de California","Leche","Hognose","Otra",
  ],
  otro: [],
};

const ESPECIES = [
  { key: "perro", emoji: "🐶", label: "Perro" },
  { key: "gato", emoji: "🐱", label: "Gato" },
  { key: "ave", emoji: "🐦", label: "Ave" },
  { key: "conejo", emoji: "🐰", label: "Conejo" },
  { key: "roedor", emoji: "🐹", label: "Roedor" },
  { key: "serpiente", emoji: "🐍", label: "Serpiente" },
  { key: "otro", emoji: "🐾", label: "Otro" },
];

const MESES = [
  "Enero","Febrero","Marzo","Abril","Mayo","Junio",
  "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre",
];

const anioActual = new Date().getFullYear();
const ANIOS = Array.from({ length: 30 }, (_, i) => anioActual - i);

export default function EditarMascotaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [loadingData, setLoadingData] = useState(true);
  const [loading, setLoading] = useState(false);

  const [nombre, setNombre] = useState("");
  const [especie, setEspecie] = useState("perro");
  const [especiePersonalizada, setEspeciePersonalizada] = useState("");
  const [raza, setRaza] = useState("");
  const [razaPersonalizada, setRazaPersonalizada] = useState("");
  const [mesNacimiento, setMesNacimiento] = useState<number | null>(null);
  const [anioNacimiento, setAnioNacimiento] = useState<number | null>(null);
  const [peso, setPeso] = useState("");

  const [modalRazaVisible, setModalRazaVisible] = useState(false);
  const [showMesPicker, setShowMesPicker] = useState(false);
  const [showAnioPicker, setShowAnioPicker] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const razasDisponibles = RAZAS[especie] || [];
  const razasFiltradas = razasDisponibles.filter((r) =>
    r.toLowerCase().includes(busqueda.toLowerCase())
  );

  useEffect(() => {
    cargarMascota();
  }, []);

  const cargarMascota = async () => {
    try {
      const data = await getMascota(id);
      setNombre(data.nombre);

      const especieKey = ESPECIES.find(e => e.key === data.especie.toLowerCase());
      if (especieKey) {
        setEspecie(data.especie.toLowerCase());
      } else {
        setEspecie("otro");
        setEspeciePersonalizada(data.especie);
      }

      const razaLista = RAZAS[data.especie.toLowerCase()] || [];
      if (razaLista.includes(data.raza)) {
        setRaza(data.raza);
      } else if (data.raza) {
        setRaza("Otra");
        setRazaPersonalizada(data.raza);
      }

      if (data.fechaNacimiento) {
        const fecha = new Date(data.fechaNacimiento);
        setMesNacimiento(fecha.getMonth() + 1);
        setAnioNacimiento(fecha.getFullYear());
      }

      setPeso(data.peso?.toString() || "");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoadingData(false);
    }
  };

  const seleccionarEspecie = (key: string) => {
    setEspecie(key);
    setRaza("");
    setRazaPersonalizada("");
    setEspeciePersonalizada("");
  };

  const seleccionarRaza = (r: string) => {
    setRaza(r);
    setRazaPersonalizada("");
    setBusqueda("");
    setModalRazaVisible(false);
  };

  const handleGuardar = async () => {
    if (!nombre.trim()) {
      Alert.alert("Falta el nombre", "Ingresa el nombre de tu mascota");
      return;
    }
    if (especie === "otro" && !especiePersonalizada.trim()) {
      Alert.alert("Falta la especie", "Indica qué tipo de mascota es");
      return;
    }
    if (especie !== "otro" && !raza) {
      Alert.alert("Falta la raza", "Selecciona la raza de tu mascota");
      return;
    }
    if (raza === "Otra" && !razaPersonalizada.trim()) {
      Alert.alert("Falta la raza", "Escribe la raza de tu mascota");
      return;
    }
    if (!anioNacimiento) {
      Alert.alert("Falta el año", "Selecciona el año de nacimiento");
      return;
    }
    if (!peso) {
      Alert.alert("Falta el peso", "Ingresa el peso en kg");
      return;
    }

    setLoading(true);
    try {
      await updateMascota(id, {
        nombre: nombre.trim(),
        especie: especie === "otro" ? especiePersonalizada.trim() : especie,
        raza: raza === "Otra" ? razaPersonalizada.trim() : raza,
        fechaNacimiento: new Date(anioNacimiento!, (mesNacimiento || 1) - 1, 1).toISOString(),
        peso: parseFloat(peso),
      });
      Alert.alert("¡Actualizado!", `${nombre} fue actualizado correctamente 🐾`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <ImageBackground
        source={require("../../../assets/images/fondo.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={colors.primary} style={{ flex: 1 }} />
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require("../../../assets/images/fondo.png")}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Editar mascota</Text>
          <View style={{ width: 24 }} />
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.card}>
              <Text style={styles.emojiGrande}>
                {ESPECIES.find((e) => e.key === especie)?.emoji || "🐾"}
              </Text>

              <Text style={styles.label}>Nombre *</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: Luna"
                  placeholderTextColor={colors.textLight}
                  value={nombre}
                  onChangeText={setNombre}
                  autoCapitalize="words"
                />
              </View>

              <Text style={styles.label}>Especie *</Text>
              <View style={styles.especieGrid}>
                {ESPECIES.map((e) => (
                  <TouchableOpacity
                    key={e.key}
                    style={[styles.especieBtn, especie === e.key && styles.especieBtnActive]}
                    onPress={() => seleccionarEspecie(e.key)}
                  >
                    <Text style={styles.especieEmoji}>{e.emoji}</Text>
                    <Text style={[styles.especieBtnText, especie === e.key && styles.especieBtnTextActive]}>
                      {e.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {especie === "otro" && (
                <>
                  <Text style={styles.label}>¿Cuál es la especie? *</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.input}
                      placeholder="Ej: Tortuga, Iguana..."
                      placeholderTextColor={colors.textLight}
                      value={especiePersonalizada}
                      onChangeText={setEspeciePersonalizada}
                      autoCapitalize="words"
                    />
                  </View>
                </>
              )}

              {especie !== "otro" && razasDisponibles.length > 0 && (
                <>
                  <Text style={styles.label}>Raza *</Text>
                  <TouchableOpacity
                    style={styles.selectorBtn}
                    onPress={() => setModalRazaVisible(true)}
                  >
                    <Text style={[styles.selectorText, !raza && { color: colors.textLight }]}>
                      {raza || "Seleccionar raza"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color={colors.textLight} />
                  </TouchableOpacity>

                  {raza === "Otra" && (
                    <>
                      <Text style={styles.label}>¿Cuál es la raza? *</Text>
                      <View style={styles.inputWrapper}>
                        <TextInput
                          style={styles.input}
                          placeholder="Escribe la raza..."
                          placeholderTextColor={colors.textLight}
                          value={razaPersonalizada}
                          onChangeText={setRazaPersonalizada}
                          autoCapitalize="words"
                        />
                      </View>
                    </>
                  )}
                </>
              )}

              <Text style={styles.label}>Fecha de nacimiento *</Text>
              <View style={styles.fechaRow}>
                <TouchableOpacity
                  style={[styles.selectorBtn, { flex: 1, marginRight: spacing.sm }]}
                  onPress={() => setShowMesPicker(true)}
                >
                  <Text style={[styles.selectorText, !mesNacimiento && { color: colors.textLight }]}>
                    {mesNacimiento ? MESES[mesNacimiento - 1] : "Mes"}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={colors.textLight} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.selectorBtn, { flex: 1 }]}
                  onPress={() => setShowAnioPicker(true)}
                >
                  <Text style={[styles.selectorText, !anioNacimiento && { color: colors.textLight }]}>
                    {anioNacimiento || "Año"}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={colors.textLight} />
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Peso (kg) *</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ej: 8.5"
                  placeholderTextColor={colors.textLight}
                  value={peso}
                  onChangeText={setPeso}
                  keyboardType="decimal-pad"
                />
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleGuardar}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Guardar cambios</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <AppHeader />
      </View>

      {/* Modal razas */}
      <Modal visible={modalRazaVisible} animationType="slide" transparent onRequestClose={() => setModalRazaVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Seleccionar raza</Text>
              <TouchableOpacity onPress={() => { setModalRazaVisible(false); setBusqueda(""); }}>
                <Ionicons name="close" size={24} color={colors.primaryDark} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchWrapper}>
              <Ionicons name="search-outline" size={18} color={colors.textLight} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar raza..."
                placeholderTextColor={colors.textLight}
                value={busqueda}
                onChangeText={setBusqueda}
                autoCapitalize="words"
              />
              {busqueda.length > 0 && (
                <TouchableOpacity onPress={() => setBusqueda("")}>
                  <Ionicons name="close-circle" size={18} color={colors.textLight} />
                </TouchableOpacity>
              )}
            </View>
            <FlatList
              data={razasFiltradas}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.razaItem, raza === item && styles.razaItemActive]}
                  onPress={() => seleccionarRaza(item)}
                >
                  <Text style={[styles.razaItemText, raza === item && styles.razaItemTextActive]}>{item}</Text>
                  {raza === item && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>

      {/* Modal mes */}
      <Modal visible={showMesPicker} animationType="slide" transparent onRequestClose={() => setShowMesPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mes de nacimiento</Text>
              <TouchableOpacity onPress={() => setShowMesPicker(false)}>
                <Ionicons name="close" size={24} color={colors.primaryDark} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={MESES}
              keyExtractor={(item) => item}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={[styles.razaItem, mesNacimiento === index + 1 && styles.razaItemActive]}
                  onPress={() => { setMesNacimiento(index + 1); setShowMesPicker(false); }}
                >
                  <Text style={[styles.razaItemText, mesNacimiento === index + 1 && styles.razaItemTextActive]}>{item}</Text>
                  {mesNacimiento === index + 1 && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        </View>
      </Modal>

      {/* Modal año */}
      <Modal visible={showAnioPicker} animationType="slide" transparent onRequestClose={() => setShowAnioPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Año de nacimiento</Text>
              <TouchableOpacity onPress={() => setShowAnioPicker(false)}>
                <Ionicons name="close" size={24} color={colors.primaryDark} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={ANIOS}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.razaItem, anioNacimiento === item && styles.razaItemActive]}
                  onPress={() => { setAnioNacimiento(item); setShowAnioPicker(false); }}
                >
                  <Text style={[styles.razaItemText, anioNacimiento === item && styles.razaItemTextActive]}>{item}</Text>
                  {anioNacimiento === item && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        </View>
      </Modal>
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
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 28,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  emojiGrande: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: "#FDFAF5",
  },
  input: {
    paddingVertical: spacing.md,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  especieGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  especieBtn: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FDFAF5",
    minWidth: 72,
  },
  especieBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  especieEmoji: { fontSize: 22, marginBottom: 2 },
  especieBtnText: {
    fontSize: fontSizes.xs,
    color: colors.textLight,
    fontWeight: "600",
  },
  especieBtnTextActive: { color: "#fff" },
  selectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: "#FDFAF5",
  },
  selectorText: {
    fontSize: fontSizes.md,
    color: colors.text,
  },
  fechaRow: {
    flexDirection: "row",
    marginBottom: spacing.md,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
  },
  buttonText: {
    color: "#fff",
    fontSize: fontSizes.md,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: fontSizes.lg,
    fontWeight: "bold",
    color: colors.primaryDark,
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: "#FDFAF5",
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  razaItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  razaItemActive: { backgroundColor: "transparent" },
  razaItemText: {
    fontSize: fontSizes.md,
    color: colors.text,
  },
  razaItemTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.5,
  },
});
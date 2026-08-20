import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { createMascota } from '../services/api';

export default function NuevaMascotaScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId: string }>();

  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('');
  const [raza, setRaza] = useState('');
  const [edad, setEdad] = useState('');
  const [peso, setPeso] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGuardar = async () => {
    if (!nombre.trim() || !especie.trim()) {
      Alert.alert('Faltan datos', 'El nombre y la especie son obligatorios');
      return;
    }

    setLoading(true);
    try {
      await createMascota({
        userId,
        nombre: nombre.trim(),
        especie: especie.trim().toLowerCase(),
        raza: raza.trim() || undefined,
        edad: edad ? parseInt(edad, 10) : undefined,
        peso: peso ? parseFloat(peso) : undefined,
      });
      router.back(); // vuelve al Home
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.titulo}>Nueva mascota 🐾</Text>

      <TextInput
        style={styles.input}
        placeholder="Nombre *"
        value={nombre}
        onChangeText={setNombre}
      />

      <TextInput
        style={styles.input}
        placeholder="Especie * (perro, gato...)"
        value={especie}
        onChangeText={setEspecie}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Raza (opcional)"
        value={raza}
        onChangeText={setRaza}
      />

      <TextInput
        style={styles.input}
        placeholder="Edad en meses (opcional)"
        value={edad}
        onChangeText={setEdad}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="Peso en kg (opcional)"
        value={peso}
        onChangeText={setPeso}
        keyboardType="decimal-pad"
      />

      <TouchableOpacity style={styles.button} onPress={handleGuardar} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Guardar</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelar} onPress={() => router.back()}>
        <Text style={styles.cancelarText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2d6a4f',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2d6a4f',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelar: {
    padding: 16,
    alignItems: 'center',
  },
  cancelarText: {
    color: '#666',
  },
});
import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, ImageBackground, Alert, TextInput,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { createCalificacion } from '@/services/api';
import AppFooter from '@/components/AppFooter';

export default function Calificar() {
  const { vetId, vetNombre } = useLocalSearchParams<{ vetId: string; vetNombre: string }>();

  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleGuardar = async () => {
    if (puntuacion === 0) {
      Alert.alert('Requerido', 'Selecciona una puntuación.');
      return;
    }
    try {
      setGuardando(true);
      await createCalificacion({ vetId, puntuacion, comentario });
      Alert.alert('¡Gracias!', 'Tu calificación fue enviada.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
  if (error.message?.toLowerCase().includes('ya calificaste')) {
    Alert.alert(
      'Ya calificado',
      'Ya enviaste una calificación para este veterinario.',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  } else {
    Alert.alert('Error', error.message || 'No se pudo enviar la calificación.');
  }
} finally {
      setGuardando(false);
    }
  };

  return (
    <ImageBackground
      source={require('@/assets/images/fondo.png')}
      style={styles.background}
      imageStyle={{ opacity: 0.15 }}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Calificar</Text>
          <View style={{ width: 32 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Info vet */}
          <View style={styles.card}>
            <View style={styles.avatarVet}>
              <Ionicons name="person" size={36} color={colors.primary} />
            </View>
            <Text style={styles.vetNombre}>{vetNombre}</Text>
            <Text style={styles.vetSub}>¿Cómo fue tu experiencia?</Text>
          </View>

          {/* Estrellas */}
          <View style={styles.card}>
            <Text style={styles.label}>Puntuación *</Text>
            <View style={styles.estrellas}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setPuntuacion(star)}>
                  <Ionicons
                    name={star <= puntuacion ? 'star' : 'star-outline'}
                    size={40}
                    color={star <= puntuacion ? '#F5A623' : '#ccc'}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.puntuacionTexto}>
              {puntuacion === 0 ? 'Toca una estrella' :
               puntuacion === 1 ? 'Muy malo' :
               puntuacion === 2 ? 'Malo' :
               puntuacion === 3 ? 'Regular' :
               puntuacion === 4 ? 'Bueno' : 'Excelente'}
            </Text>
          </View>

          {/* Comentario */}
          <View style={styles.card}>
            <Text style={styles.label}>Comentario (opcional)</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Cuéntanos tu experiencia con el veterinario..."
              placeholderTextColor="#bbb"
              value={comentario}
              onChangeText={setComentario}
              multiline
              numberOfLines={4}
            />
          </View>

          <TouchableOpacity
            style={[styles.boton, guardando && styles.botonDeshabilitado]}
            onPress={handleGuardar}
            disabled={guardando}
          >
            {guardando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="star-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.botonTexto}>Enviar calificación</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 80 }} />
        </ScrollView>

        <AppFooter />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.background },
  overlay: { flex: 1, backgroundColor: 'rgba(245, 237, 217, 0.92)' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12,
    backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: '#e0d6c2',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.primary },
  contenido: { padding: 16 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2,
    alignItems: 'center',
  },
  avatarVet: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.background, justifyContent: 'center',
    alignItems: 'center', marginBottom: 12,
    borderWidth: 2, borderColor: colors.primary,
  },
  vetNombre: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 4 },
  vetSub: { fontSize: 13, color: '#888' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 12, alignSelf: 'flex-start' },
  estrellas: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  puntuacionTexto: { fontSize: 14, color: '#888', fontWeight: '600' },
  input: {
    backgroundColor: '#f9f5ee', borderRadius: 8, borderWidth: 1,
    borderColor: '#e0d6c2', paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: colors.text, width: '100%',
  },
  inputMultiline: { height: 100, textAlignVertical: 'top' },
  boton: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 15,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, ImageBackground, Alert, TextInput,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getHistoriaMedica, updateCita, updateHistoriaMedica } from '@/services/api';
import AppFooter from '@/components/AppFooter';

export default function CompletarCita() {
  const { citaId, mascotaId } = useLocalSearchParams<{ citaId: string; mascotaId: string }>();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Campos cita
  const [diagnostico, setDiagnostico] = useState('');
  const [notasCita, setNotasCita] = useState('');

  // Campos historia médica
  const [vacunas, setVacunas] = useState('');
  const [alergias, setAlergias] = useState('');
  const [condiciones, setCondiciones] = useState('');
  const [notasHistoria, setNotasHistoria] = useState('');

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const historia = await getHistoriaMedica(mascotaId);
          if (historia) {
            setVacunas(historia.vacunas ?? '');
            setAlergias(historia.alergias ?? '');
            setCondiciones(historia.condiciones ?? '');
            setNotasHistoria(historia.notas ?? '');
          }
        } catch {
          // Sin historia previa, campos vacíos
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [mascotaId])
  );

  const handleGuardar = async () => {
    if (!diagnostico.trim()) {
      Alert.alert('Requerido', 'El diagnóstico es obligatorio.');
      return;
    }

    try {
      setGuardando(true);

      await Promise.all([
        updateCita(citaId, { status: 'COMPLETADA', diagnostico, notas: notasCita }),
        updateHistoriaMedica(mascotaId, {
          vacunas,
          alergias,
          condiciones,
          notas: notasHistoria,
        }),
      ]);

      Alert.alert('¡Listo!', 'Cita completada e historia médica actualizada.', [
        { text: 'OK', onPress: () => router.replace('/mis-citas-vet' as any) },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo guardar.');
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
          <Text style={styles.headerTitle}>Completar cita</Text>
          <View style={{ width: 32 }} />
        </View>

        {cargando ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.contenido}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Diagnóstico */}
            <Text style={styles.seccionTitulo}>🩺 Diagnóstico de la visita</Text>
            <View style={styles.card}>
              <Text style={styles.label}>Diagnóstico *</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Describe el diagnóstico de esta visita..."
                placeholderTextColor="#bbb"
                value={diagnostico}
                onChangeText={setDiagnostico}
                multiline
                numberOfLines={3}
              />
              <Text style={[styles.label, { marginTop: 12 }]}>Notas de la visita</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Notas adicionales de esta cita..."
                placeholderTextColor="#bbb"
                value={notasCita}
                onChangeText={setNotasCita}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Historia médica */}
            <Text style={styles.seccionTitulo}>🏥 Actualizar historia médica</Text>
            <View style={styles.card}>
              <Text style={styles.labelInfo}>
                Esta información actualiza el expediente de la mascota.
              </Text>

              <Text style={styles.label}>💉 Vacunas</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Ej: Rabia (2026-09), Polivalente (2026-09)..."
                placeholderTextColor="#bbb"
                value={vacunas}
                onChangeText={setVacunas}
                multiline
                numberOfLines={2}
              />

              <Text style={[styles.label, { marginTop: 12 }]}>⚠️ Alergias</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: Alérgico a penicilina..."
                placeholderTextColor="#bbb"
                value={alergias}
                onChangeText={setAlergias}
              />

              <Text style={[styles.label, { marginTop: 12 }]}>🩺 Condiciones actuales</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Ej: Displasia de cadera en tratamiento..."
                placeholderTextColor="#bbb"
                value={condiciones}
                onChangeText={setCondiciones}
                multiline
                numberOfLines={2}
              />

              <Text style={[styles.label, { marginTop: 12 }]}>📝 Notas generales</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Observaciones generales del paciente..."
                placeholderTextColor="#bbb"
                value={notasHistoria}
                onChangeText={setNotasHistoria}
                multiline
                numberOfLines={3}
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
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.botonTexto}>Guardar y completar cita</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ height: 80 }} />
          </ScrollView>
        )}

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
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  contenido: { padding: 16 },
  seccionTitulo: {
    fontSize: 15, fontWeight: '700', color: colors.primary,
    marginBottom: 10, marginTop: 8,
  },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2,
  },
  labelInfo: { fontSize: 12, color: '#999', marginBottom: 12, fontStyle: 'italic' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    backgroundColor: '#f9f5ee', borderRadius: 8, borderWidth: 1,
    borderColor: '#e0d6c2', paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 14, color: colors.text,
  },
  inputMultiline: { height: 80, textAlignVertical: 'top' },
  boton: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 15,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
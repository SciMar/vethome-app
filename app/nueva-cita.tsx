import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ImageBackground,
  Alert,
  Modal,
  FlatList,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '@/constants/theme';
import { getClinica, getMascotas, createCita } from '@/services/api';
import AppFooter from '@/components/AppFooter';
import { TextInput } from 'react-native';

// Genera slots cada 30 min entre 7:00 y 19:00
const generarSlots = () => {
  const slots: string[] = [];
  for (let h = 7; h <= 18; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  slots.push('19:00');
  return slots;
};

const SLOTS = generarSlots();

export default function NuevaCita() {
  const { clinicaId } = useLocalSearchParams<{ clinicaId: string }>();

  const [mascotas, setMascotas] = useState<any[]>([]);
  const [vets, setVets] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [mascotaId, setMascotaId] = useState('');
  const [vetId, setVetId] = useState('');
  const [fecha, setFecha] = useState<Date | null>(null);
  const [hora, setHora] = useState('');
  const [notas, setNotas] = useState('');

  const [modalMascota, setModalMascota] = useState(false);
  const [modalVet, setModalVet] = useState(false);
  const [modalHora, setModalHora] = useState(false);
  const [mostrarCalendario, setMostrarCalendario] = useState(false);

  const mascotaSeleccionada = mascotas.find((m) => m.id === mascotaId);
  const vetSeleccionado = vets.find((v) => v.veterinario.id === vetId);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const [clinicaData, mascotasData] = await Promise.all([
            getClinica(clinicaId),
            getMascotas(),
          ]);
          setVets(clinicaData.veterinarios ?? []);
          setMascotas(mascotasData);
        } catch {
          Alert.alert('Error', 'No se pudieron cargar los datos.');
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [clinicaId])
  );

  const formatFechaDisplay = (d: Date) =>
    d.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  const handleAgendar = async () => {
    if (!mascotaId || !vetId || !fecha || !hora) {
      Alert.alert('Campos requeridos', 'Completa todos los campos obligatorios.');
      return;
    }

    const [hh, mm] = hora.split(':');
    const fechaFinal = new Date(fecha);
    fechaFinal.setHours(parseInt(hh), parseInt(mm), 0, 0);

    try {
      setGuardando(true);
      await createCita({
        vetId,
        mascotaId,
        fecha: fechaFinal.toISOString(),
        notas,
      });
      Alert.alert('¡Cita agendada!', 'Tu cita fue registrada exitosamente.', [
        { text: 'Ver mis citas', onPress: () => router.replace('/citas' as any) },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo agendar la cita.');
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Agendar cita</Text>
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
            {/* Mascota */}
            <Text style={styles.label}>Mascota *</Text>
            <TouchableOpacity style={styles.selector} onPress={() => setModalMascota(true)}>
              <Text style={mascotaId ? styles.selectorTexto : styles.selectorPlaceholder}>
                {mascotaSeleccionada ? `🐾 ${mascotaSeleccionada.nombre}` : 'Selecciona una mascota'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#888" />
            </TouchableOpacity>

            {/* Veterinario */}
            <Text style={styles.label}>Veterinario *</Text>
            <TouchableOpacity style={styles.selector} onPress={() => setModalVet(true)}>
              <Text style={vetId ? styles.selectorTexto : styles.selectorPlaceholder}>
                {vetSeleccionado
                  ? `👨‍⚕️ ${vetSeleccionado.veterinario.usuario.nombre}`
                  : 'Selecciona un veterinario'}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#888" />
            </TouchableOpacity>

            {/* Fecha */}
            <Text style={styles.label}>Fecha *</Text>
            <TouchableOpacity
              style={styles.selector}
              onPress={() => setMostrarCalendario(true)}
            >
              <Text style={fecha ? styles.selectorTexto : styles.selectorPlaceholder}>
                {fecha ? `📅 ${formatFechaDisplay(fecha)}` : 'Selecciona una fecha'}
              </Text>
              <Ionicons name="calendar-outline" size={18} color="#888" />
            </TouchableOpacity>

            {/* Calendario nativo */}
            {mostrarCalendario && (
              <DateTimePicker
                value={fecha ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                minimumDate={new Date()}
                onChange={(_, selected) => {
                  setMostrarCalendario(Platform.OS === 'ios');
                  if (selected) setFecha(selected);
                }}
                locale="es-CO"
              />
            )}

            {/* Hora */}
            <Text style={styles.label}>Hora *</Text>
            <TouchableOpacity style={styles.selector} onPress={() => setModalHora(true)}>
              <Text style={hora ? styles.selectorTexto : styles.selectorPlaceholder}>
                {hora ? `🕐 ${hora}` : 'Selecciona un horario'}
              </Text>
              <Ionicons name="time-outline" size={18} color="#888" />
            </TouchableOpacity>

            {/* Notas */}
            <Text style={styles.label}>Notas (opcional)</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Describe el motivo de la visita..."
              placeholderTextColor="#bbb"
              value={notas}
              onChangeText={setNotas}
              multiline
              numberOfLines={4}
            />

            {/* Botón */}
            <TouchableOpacity
              style={[styles.boton, guardando && styles.botonDeshabilitado]}
              onPress={handleAgendar}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="calendar-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.botonTexto}>Confirmar cita</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ height: 80 }} />
          </ScrollView>
        )}

        {/* Modal mascotas */}
        <Modal visible={modalMascota} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitulo}>Selecciona una mascota</Text>
              <FlatList
                data={mascotas}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => { setMascotaId(item.id); setModalMascota(false); }}
                  >
                    <Text style={styles.modalItemTexto}>🐾 {item.nombre}</Text>
                    <Text style={styles.modalItemSub}>{item.especie} · {item.raza}</Text>
                  </TouchableOpacity>
                )}
              />
              <TouchableOpacity style={styles.modalCerrar} onPress={() => setModalMascota(false)}>
                <Text style={styles.modalCerrarTexto}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal veterinarios */}
        <Modal visible={modalVet} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitulo}>Selecciona un veterinario</Text>
              {vets.length === 0 ? (
                <Text style={styles.textoVacio}>Esta clínica no tiene vets registrados.</Text>
              ) : (
                <FlatList
                  data={vets}
                  keyExtractor={(item) => item.veterinario.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.modalItem}
                      onPress={() => { setVetId(item.veterinario.id); setModalVet(false); }}
                    >
                      <Text style={styles.modalItemTexto}>
                        👨‍⚕️ {item.veterinario.usuario.nombre}
                      </Text>
                      <Text style={styles.modalItemSub}>
                        TP: {item.veterinario.tarjetaProfesional}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              )}
              <TouchableOpacity style={styles.modalCerrar} onPress={() => setModalVet(false)}>
                <Text style={styles.modalCerrarTexto}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal horarios */}
        <Modal visible={modalHora} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitulo}>Selecciona un horario</Text>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.slotsGrid}>
                  {SLOTS.map((slot) => (
                    <TouchableOpacity
                      key={slot}
                      style={[
                        styles.slot,
                        hora === slot && styles.slotSeleccionado,
                      ]}
                      onPress={() => { setHora(slot); setModalHora(false); }}
                    >
                      <Text
                        style={[
                          styles.slotTexto,
                          hora === slot && styles.slotTextoSeleccionado,
                        ]}
                      >
                        {slot}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <TouchableOpacity style={styles.modalCerrar} onPress={() => setModalHora(false)}>
                <Text style={styles.modalCerrarTexto}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <AppFooter />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.background },
  overlay: { flex: 1, backgroundColor: 'rgba(245, 237, 217, 0.92)' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: '#e0d6c2',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.primary },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  contenido: { padding: 16 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
    marginTop: 14,
  },
  selector: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0d6c2',
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorTexto: { fontSize: 15, color: colors.text, flex: 1 },
  selectorPlaceholder: { fontSize: 15, color: '#bbb', flex: 1 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0d6c2',
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.text,
  },
  inputMultiline: { height: 100, textAlignVertical: 'top' },
  boton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0e8d8',
  },
  modalItemTexto: { fontSize: 15, color: colors.text, fontWeight: '600' },
  modalItemSub: { fontSize: 12, color: '#888', marginTop: 2 },
  modalCerrar: { marginTop: 16, alignItems: 'center', paddingBottom: 8 },
  modalCerrarTexto: { fontSize: 15, color: '#e57373', fontWeight: '600' },
  textoVacio: { fontSize: 14, color: '#888', textAlign: 'center', padding: 20 },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  slot: {
    width: '28%',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0d6c2',
    alignItems: 'center',
    backgroundColor: '#faf7f0',
  },
  slotSeleccionado: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotTexto: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  slotTextoSeleccionado: {
    color: '#fff',
  },
});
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
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getMisCitas } from '@/services/api';
import AppFooter from '@/components/AppFooter';

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  PENDIENTE:   { label: 'Pendiente',   color: '#E8A87C' },
  CONFIRMADA:  { label: 'Confirmada',  color: '#6B7C45' },
  COMPLETADA:  { label: 'Completada',  color: '#888' },
  CANCELADA:   { label: 'Cancelada',   color: '#e57373' },
};

export default function Citas() {
  const [citas, setCitas] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const data = await getMisCitas();
          setCitas(data);
        } catch (error) {
          Alert.alert('Error', 'No se pudieron cargar las citas.');
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [])
  );

  const formatFecha = (fecha: string) => {
    const d = new Date(fecha);
    return d.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <Text style={styles.headerTitle}>Mis citas</Text>
          <View style={{ width: 32 }} />
        </View>

        {cargando ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : citas.length === 0 ? (
          <View style={styles.centrado}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <Text style={styles.textoVacio}>No tienes citas agendadas</Text>
            <Text style={styles.textoVacioSub}>
              Busca una clínica cercana para agendar
            </Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}
          >
            {citas.map((cita) => {
              const estado = STATUS_LABEL[cita.status] ?? { label: cita.status, color: '#888' };
              return (
                <View key={cita.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.iconoMascota}>
                      <Ionicons name="paw" size={22} color={colors.primary} />
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.nombreMascota}>
                        {cita.mascota?.nombre ?? 'Mascota'}
                      </Text>
                      <Text style={styles.nombreVet}>
                        Dr. {cita.veterinario?.usuario?.nombre ?? 'Veterinario'}
                      </Text>
                      <Text style={styles.fecha}>{formatFecha(cita.fecha)}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: estado.color }]}>
                      <Text style={styles.badgeText}>{estado.label}</Text>
                    </View>
                  </View>

                  {cita.notas ? (
                    <Text style={styles.notas}>📝 {cita.notas}</Text>
                  ) : null}
                </View>
              );
            })}
            <View style={{ height: 40 }} />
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
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  textoVacio: { fontSize: 16, fontWeight: '600', color: '#aaa', marginTop: 12 },
  textoVacioSub: { fontSize: 13, color: '#bbb', textAlign: 'center', paddingHorizontal: 40 },
  contenido: { padding: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  iconoMascota: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardInfo: { flex: 1 },
  nombreMascota: { fontSize: 15, fontWeight: '700', color: colors.text },
  nombreVet: { fontSize: 13, color: '#666', marginTop: 2 },
  fecha: { fontSize: 12, color: '#999', marginTop: 3 },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  notas: { fontSize: 13, color: '#888', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0e8d8' },
});
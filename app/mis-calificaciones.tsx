import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  ActivityIndicator, ImageBackground, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getMe, getCalificacionesVet } from '@/services/api';
import AppFooter from '@/components/AppFooter';

const Estrellas = ({ puntuacion }: { puntuacion: number }) => (
  <View style={{ flexDirection: 'row', gap: 2 }}>
    {[1, 2, 3, 4, 5].map((s) => (
      <Ionicons
        key={s}
        name={s <= puntuacion ? 'star' : 'star-outline'}
        size={14}
        color={s <= puntuacion ? '#F5A623' : '#ccc'}
      />
    ))}
  </View>
);

export default function MisCalificaciones() {
  const [calificaciones, setCalificaciones] = useState<any[]>([]);
  const [promedio, setPromedio] = useState(0);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const me = await getMe();
          const data = await getCalificacionesVet(me.veterinario.id);
          setCalificaciones(data);
          if (data.length > 0) {
            const prom = data.reduce((acc: number, c: any) => acc + c.puntuacion, 0) / data.length;
            setPromedio(Math.round(prom * 10) / 10);
          }
        } catch {
          Alert.alert('Error', 'No se pudieron cargar las calificaciones.');
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [])
  );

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
          <Text style={styles.headerTitle}>Mis calificaciones</Text>
          <View style={{ width: 32 }} />
        </View>

        {cargando ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>

            {/* Resumen promedio */}
            <View style={styles.cardPromedio}>
              <Text style={styles.promedioNumero}>{promedio > 0 ? promedio.toFixed(1) : '—'}</Text>
              <Estrellas puntuacion={Math.round(promedio)} />
              <Text style={styles.promedioSub}>
                {calificaciones.length} {calificaciones.length === 1 ? 'reseña' : 'reseñas'}
              </Text>
            </View>

            {calificaciones.length === 0 ? (
              <View style={styles.centrado}>
                <Ionicons name="star-outline" size={48} color="#ccc" />
                <Text style={styles.textoVacio}>Aún no tienes calificaciones</Text>
              </View>
            ) : (
              calificaciones.map((c) => (
                <View key={c.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.avatar}>
                      <Ionicons name="person" size={20} color={colors.primary} />
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.nombreUsuario}>{c.usuario?.nombre ?? 'Usuario'}</Text>
                      <Estrellas puntuacion={c.puntuacion} />
                    </View>
                    <Text style={styles.fecha}>
                      {new Date(c.fecha).toLocaleDateString('es-CO', {
                        day: '2-digit', month: 'short', year: 'numeric',
                      })}
                    </Text>
                  </View>
                  {c.comentario ? (
                    <Text style={styles.comentario}>"{c.comentario}"</Text>
                  ) : null}
                </View>
              ))
            )}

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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 52, paddingBottom: 12,
    backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: '#e0d6c2',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.primary },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  contenido: { padding: 16 },
  cardPromedio: {
    backgroundColor: '#fff', borderRadius: 12, padding: 24,
    marginBottom: 16, alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6, elevation: 2,
  },
  promedioNumero: { fontSize: 48, fontWeight: '700', color: colors.primary },
  promedioSub: { fontSize: 13, color: '#888', marginTop: 4 },
  textoVacio: { fontSize: 16, fontWeight: '600', color: '#aaa', marginTop: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14,
    marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.background, justifyContent: 'center',
    alignItems: 'center', marginRight: 12,
  },
  cardInfo: { flex: 1, gap: 4 },
  nombreUsuario: { fontSize: 14, fontWeight: '600', color: colors.text },
  fecha: { fontSize: 11, color: '#999' },
  comentario: {
    fontSize: 13, color: '#666', fontStyle: 'italic',
    marginTop: 10, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: '#f0e8d8',
    lineHeight: 20,
  },
});

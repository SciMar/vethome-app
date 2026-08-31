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
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getClinica } from '@/services/api';
import AppFooter from '@/components/AppFooter';

interface VetInfo {
  id: string;
  tarjetaProfesional: string;
  usuario: {
    nombre: string;
    email: string;
  };
}

interface VetClinica {
  veterinario: VetInfo;
}

interface Clinica {
  id: string;
  nombre: string;
  direccion: string;
  telefono?: string;
  email?: string;
  veterinarios: VetClinica[];
}

export default function ClinicaDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [clinica, setClinica] = useState<Clinica | null>(null);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const data = await getClinica(id);
          setClinica(data);
        } catch (error) {
          Alert.alert('Error', 'No se pudo cargar la clínica.');
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [id])
  );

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
          <Text style={styles.headerTitle}>Detalle de clínica</Text>
          <View style={{ width: 32 }} />
        </View>

        {cargando ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : !clinica ? (
          <View style={styles.centrado}>
            <Text style={styles.textoError}>No se encontró la clínica.</Text>
          </View>
        ) : (
          <>
            <ScrollView
              contentContainerStyle={styles.contenido}
              showsVerticalScrollIndicator={false}
            >
              {/* Tarjeta info clínica */}
              <View style={styles.card}>
                <Text style={styles.nombreClinica}>{clinica.nombre}</Text>

                <View style={styles.filaInfo}>
                  <Ionicons name="location-outline" size={18} color={colors.primary} />
                  <Text style={styles.textoInfo}>{clinica.direccion}</Text>
                </View>

                {clinica.telefono ? (
                  <View style={styles.filaInfo}>
                    <Ionicons name="call-outline" size={18} color={colors.primary} />
                    <Text style={styles.textoInfo}>{clinica.telefono}</Text>
                  </View>
                ) : null}

                {clinica.email ? (
                  <View style={styles.filaInfo}>
                    <Ionicons name="mail-outline" size={18} color={colors.primary} />
                    <Text style={styles.textoInfo}>{clinica.email}</Text>
                  </View>
                ) : null}
              </View>

              {/* Sección veterinarios */}
              <Text style={styles.tituloSeccion}>
                Veterinarios ({clinica.veterinarios.length})
              </Text>

              {clinica.veterinarios.length === 0 ? (
                <View style={styles.card}>
                  <Text style={styles.textoVacio}>
                    Esta clínica aún no tiene veterinarios registrados.
                  </Text>
                </View>
              ) : (
                clinica.veterinarios.map((vc, index) => (
                  <View key={index} style={styles.cardVet}>
                    <View style={styles.avatarVet}>
                      <Ionicons name="person" size={26} color={colors.primary} />
                    </View>
                    <View style={styles.infoVet}>
                      <Text style={styles.nombreVet}>
                        {vc.veterinario.usuario.nombre}
                      </Text>
                      <Text style={styles.emailVet}>
                        {vc.veterinario.usuario.email}
                      </Text>
                      <Text style={styles.tarjetaVet}>
                        TP: {vc.veterinario.tarjetaProfesional}
                      </Text>
                    </View>
                  </View>
                ))
              )}

              <View style={{ height: 120 }} />
            </ScrollView>

            {/* Botón agendar */}
            <View style={styles.contenedorBoton}>
              <TouchableOpacity
                style={styles.botonAgendar}
                onPress={() =>
                  router.push(`/nueva-cita?clinicaId=${clinica.id}` as any)
                }
              >
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color="#fff"
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.textoBotonAgendar}>Agendar cita</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <AppFooter />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: colors.background,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(245, 237, 217, 0.92)',
  },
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
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoError: {
    color: colors.text,
    fontSize: 15,
  },
  contenido: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  nombreClinica: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 12,
  },
  filaInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  textoInfo: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
  tituloSeccion: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 10,
    marginTop: 4,
  },
  cardVet: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  avatarVet: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoVet: {
    flex: 1,
  },
  nombreVet: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  emailVet: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  tarjetaVet: {
    fontSize: 12,
    color: colors.accent,
    marginTop: 3,
  },
  textoVacio: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  contenedorBoton: {
    position: 'absolute',
    bottom: 70,
    left: 16,
    right: 16,
  },
  botonAgendar: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
  textoBotonAgendar: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
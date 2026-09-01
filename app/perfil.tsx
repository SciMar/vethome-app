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
import { getMe, logout } from '@/services/api';
import AppFooter from '@/components/AppFooter';

const ROL_LABEL: Record<string, string> = {
  USER: 'Propietario de mascota',
  VETERINARIAN: 'Veterinario',
  SUPER_ADMIN: 'Administrador',
};

export default function Perfil() {
  const [usuario, setUsuario] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const cargar = async () => {
        try {
          setCargando(true);
          const data = await getMe();
          setUsuario(data);
        } catch {
          Alert.alert('Error', 'No se pudo cargar el perfil.');
        } finally {
          setCargando(false);
        }
      };
      cargar();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás segura de que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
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
          <Text style={styles.headerTitle}>Mi perfil</Text>
          <View style={{ width: 32 }} />
        </View>

        {cargando ? (
          <View style={styles.centrado}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : !usuario ? (
          <View style={styles.centrado}>
            <Text style={styles.textoError}>No se pudo cargar el perfil.</Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.contenido}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={48} color={colors.primary} />
              </View>
              <Text style={styles.nombre}>{usuario.nombre}</Text>
              <View style={styles.rolBadge}>
                <Text style={styles.rolTexto}>
                  {ROL_LABEL[usuario.role] ?? usuario.role}
                </Text>
              </View>
            </View>

            {/* Datos */}
            <View style={styles.card}>
              <Text style={styles.seccionTitulo}>Información de la cuenta</Text>

              <View style={styles.fila}>
                <Ionicons name="mail-outline" size={18} color={colors.primary} />
                <View style={styles.filaInfo}>
                  <Text style={styles.filaLabel}>Correo electrónico</Text>
                  <Text style={styles.filaValor}>{usuario.email}</Text>
                </View>
              </View>

              {usuario.telefono ? (
                <View style={styles.fila}>
                  <Ionicons name="call-outline" size={18} color={colors.primary} />
                  <View style={styles.filaInfo}>
                    <Text style={styles.filaLabel}>Teléfono</Text>
                    <Text style={styles.filaValor}>{usuario.telefono}</Text>
                  </View>
                </View>
              ) : null}

              {usuario.direccion ? (
                <View style={styles.fila}>
                  <Ionicons name="location-outline" size={18} color={colors.primary} />
                  <View style={styles.filaInfo}>
                    <Text style={styles.filaLabel}>Dirección</Text>
                    <Text style={styles.filaValor}>{usuario.direccion}</Text>
                  </View>
                </View>
              ) : null}

              <View style={styles.fila}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                <View style={styles.filaInfo}>
                  <Text style={styles.filaLabel}>Miembro desde</Text>
                  <Text style={styles.filaValor}>
                    {new Date(usuario.createdAt).toLocaleDateString('es-CO', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </Text>
                </View>
              </View>
            </View>

            {/* Cerrar sesión */}
            <TouchableOpacity style={styles.botonLogout} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color="#e57373" />
              <Text style={styles.botonLogoutTexto}>Cerrar sesión</Text>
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
  textoError: { fontSize: 15, color: colors.text },
  contenido: { padding: 16 },
  avatarContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  nombre: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  rolBadge: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 5,
  },
  rolTexto: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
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
  seccionTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0e8d8',
  },
  filaInfo: { flex: 1 },
  filaLabel: { fontSize: 12, color: '#999', marginBottom: 2 },
  filaValor: { fontSize: 15, color: colors.text, fontWeight: '500' },
  botonLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: '#e57373',
  },
  botonLogoutTexto: {
    fontSize: 15,
    fontWeight: '700',
    color: '#e57373',
  },
});
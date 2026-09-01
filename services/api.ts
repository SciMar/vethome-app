import * as SecureStore from "expo-secure-store";

const API_URL = "http://192.168.1.6:3000";

// ---- Manejo del token ----

export async function saveToken(token: string) {
  await SecureStore.setItemAsync("access_token", token);
}

export async function getToken() {
  return await SecureStore.getItemAsync("access_token");
}

export async function logout() {
  await SecureStore.deleteItemAsync("access_token");
}

// ---- Auth ----

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al iniciar sesión");
  }

  await saveToken(data.access_token);
  return data; // { access_token, usuario }
}

// ---- Mascotas ----

export async function getMascotas() {
  const token = await getToken();
  const res = await fetch(`${API_URL}/mascotas`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al cargar mascotas");
  }

  return data;
}

export async function createMascota(mascota: {
  nombre: string;
  especie: string;
  raza: string;
  fechaNacimiento: string;
  peso: number;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/mascotas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(mascota),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al crear la mascota");
  }

  return data;
}

export async function register(
  nombre: string,
  email: string,
  password: string,
  role: string = "USER",
) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, email, password, role }),
  });

  const data = await res.json();

  if (!res.ok) {
    // NestJS puede devolver message como array (errores de validación) o string
    const msg = Array.isArray(data.message)
      ? data.message.join("\n")
      : data.message;
    throw new Error(msg || "Error al registrarse");
  }

  return data;
}

export async function registerVet(
  nombre: string,
  email: string,
  password: string,
  cedula: string,
  tarjetaProfesional?: string,
) {
  const res = await fetch(`${API_URL}/auth/register/vet`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre,
      email,
      password,
      cedula,
      tarjetaProfesional,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    const msg = Array.isArray(data.message)
      ? data.message.join("\n")
      : data.message;
    throw new Error(msg || "Error al registrarse");
  }

  return data;
}

export async function getMascota(id: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/mascotas/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al cargar la mascota");
  }

  return data;
}

export async function updateMascota(
  id: string,
  mascota: {
    nombre?: string;
    especie?: string;
    raza?: string;
    fechaNacimiento?: string;
    peso?: number;
  },
) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/mascotas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(mascota),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al actualizar la mascota");
  }

  return data;
}

export async function deleteMascota(id: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/mascotas/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || "Error al eliminar la mascota");
  }

  return true;
}

export async function crearTriage(data: {
  mascotaId: string;
  sintomas: string;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/triage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Error al procesar el triage");
  }

  return result;
}

export async function getClinicasCercanas(
  lat: number,
  lng: number,
  radio: number = 5,
) {
  const token = await getToken();
  const res = await fetch(
    `${API_URL}/clinicas/cercanas?lat=${lat}&lng=${lng}&radio=${radio}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al buscar clínicas");
  }

  return data;
}

export async function getClinica(id: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/clinicas/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Error al cargar la clínica");
  }

  return data;
}


export async function getMisCitas() {
  const token = await getToken();
  const res = await fetch(`${API_URL}/citas/mis-citas`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cargar citas');
  return data;
}

export async function createCita(dto: {
  vetId: string;
  mascotaId: string;
  fecha: string;
  notas?: string;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/citas`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dto),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al crear la cita');
  return data;
}

export async function getMe() {
  const token = await getToken();
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cargar perfil');
  return data;
}

export async function getHistoriaMedica(mascotaId: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/historia-medica/${mascotaId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cargar historia médica');
  return data;
}

export async function getCitasVet(vetId: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/citas/vet/${vetId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cargar citas');
  return data;
}

export async function updateCita(id: string, dto: {
  status?: string;
  diagnostico?: string;
  notas?: string;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/citas/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dto),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al actualizar cita');
  return data;
}

export async function updateHistoriaMedica(mascotaId: string, dto: {
  vacunas?: string;
  alergias?: string;
  condiciones?: string;
  notas?: string;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/historia-medica/${mascotaId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dto),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al actualizar historia médica');
  return data;
}

export async function createCalificacion(dto: {
  vetId: string;
  puntuacion: number;
  comentario?: string;
}) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/calificaciones`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dto),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al enviar calificación');
  return data;
}

export async function getCalificacionesVet(vetId: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/calificaciones/vet/${vetId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error al cargar calificaciones');
  return data;
}

export async function checkCalificacion(vetId: string) {
  const token = await getToken();
  const res = await fetch(`${API_URL}/calificaciones/check/${vetId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
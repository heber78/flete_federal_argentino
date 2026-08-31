const BASE = import.meta.env.VITE_API_URL || '/api';

const CLAVE_TOKEN = 'ffa_token';

export function guardarToken(token) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

export function leerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN);
}

export async function api(ruta, { metodo = 'GET', cuerpo, sinAuth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = leerToken();
  if (token && !sinAuth) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401) borrarToken();
    throw new Error(datos?.error || 'No pudimos conectarnos con el servidor');
  }
  return datos;
}

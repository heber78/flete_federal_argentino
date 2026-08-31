import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const CLAVE_TOKEN = 'ffa_token';

export const BASE =
  process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || 'http://10.0.2.2:4000/api';

let tokenEnMemoria = null;

export async function guardarToken(token) {
  tokenEnMemoria = token;
  await AsyncStorage.setItem(CLAVE_TOKEN, token);
}

export async function leerToken() {
  if (tokenEnMemoria) return tokenEnMemoria;
  tokenEnMemoria = await AsyncStorage.getItem(CLAVE_TOKEN);
  return tokenEnMemoria;
}

export async function borrarToken() {
  tokenEnMemoria = null;
  await AsyncStorage.removeItem(CLAVE_TOKEN);
}

export async function api(ruta, { metodo = 'GET', cuerpo, sinAuth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (!sinAuth) {
    const token = await leerToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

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
    if (respuesta.status === 401) await borrarToken();
    throw new Error(datos?.error || 'No pudimos conectarnos con el servidor');
  }
  return datos;
}

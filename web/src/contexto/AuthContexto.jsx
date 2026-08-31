import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, borrarToken, guardarToken } from '../lib/api.js';

const AuthContexto = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api('/auth/yo')
      .then((datos) => setUsuario(datos.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  const ingresar = useCallback(async (email, password) => {
    const datos = await api('/auth/login', { metodo: 'POST', cuerpo: { email, password }, sinAuth: true });
    guardarToken(datos.token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }, []);

  const registrar = useCallback(async (formulario) => {
    const datos = await api('/auth/registro', { metodo: 'POST', cuerpo: formulario, sinAuth: true });
    guardarToken(datos.token);
    setUsuario(datos.usuario);
    return datos.usuario;
  }, []);

  const salir = useCallback(() => {
    borrarToken();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, ingresar, registrar, salir, setUsuario }),
    [usuario, cargando, ingresar, registrar, salir],
  );

  return <AuthContexto.Provider value={valor}>{children}</AuthContexto.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContexto);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}

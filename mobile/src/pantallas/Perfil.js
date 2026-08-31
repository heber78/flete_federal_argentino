import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { api } from '../lib/api';
import { useAuth } from '../contexto/AuthContexto';
import { colores } from '../lib/tema';
import { Boton, Cargando, Tarjeta, estilos } from '../componentes/Ui';

export default function Perfil() {
  const { usuario, setUsuario, salir } = useAuth();
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      api('/perfil').then((datos) => {
        setStats(datos.stats);
        setUsuario(datos.usuario);
      });
    }, [setUsuario]),
  );

  if (!usuario) return <Cargando />;

  const alternarDisponible = async (valor) => {
    const datos = await api('/perfil', { metodo: 'PUT', cuerpo: { disponible: valor } });
    setUsuario(datos.usuario);
  };

  return (
    <ScrollView style={{ backgroundColor: colores.arena }} contentContainerStyle={propios.contenedor}>
      <Tarjeta style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={propios.avatar}>
          <Text style={propios.iniciales}>
            {usuario.nombre[0]}
            {usuario.apellido[0]}
          </Text>
        </View>
        <View style={{ flexShrink: 1 }}>
          <Text style={estilos.titulo}>
            {usuario.nombre} {usuario.apellido}
          </Text>
          <Text style={propios.suave}>{usuario.email}</Text>
          <Text style={propios.suave}>DNI {usuario.dni}</Text>
        </View>
      </Tarjeta>

      {stats ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            ['Entregados', stats.entregados],
            ['Vehículos', stats.vehiculos],
            ['Documentos', stats.documentos],
          ].map(([titulo, valor]) => (
            <Tarjeta key={titulo} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={propios.numero}>{valor}</Text>
              <Text style={propios.suave}>{titulo}</Text>
            </Tarjeta>
          ))}
        </View>
      ) : null}

      <Tarjeta style={{ gap: 6 }}>
        <Text style={propios.dato}>CUIT / CUIL: {usuario.cuit || '—'}</Text>
        <Text style={propios.dato}>Teléfono: {usuario.telefono}</Text>
        <Text style={propios.dato}>
          {usuario.localidad}, {usuario.provincia}
        </Text>
        {usuario.direccion ? <Text style={propios.dato}>{usuario.direccion}</Text> : null}
      </Tarjeta>

      <Tarjeta style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={propios.dato}>Disponible para viajes</Text>
        <Switch value={usuario.disponible} onValueChange={alternarDisponible} />
      </Tarjeta>

      <Boton titulo="Cerrar sesión" variante="peligro" onPress={salir} />
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 32 },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: colores.federal700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciales: { color: colores.blanco, fontSize: 20, fontWeight: '800' },
  suave: { fontSize: 12, color: colores.federal500 },
  dato: { fontSize: 14, color: colores.federal700 },
  numero: { fontSize: 20, fontWeight: '800', color: colores.federal800 },
});

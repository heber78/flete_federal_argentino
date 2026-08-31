import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../lib/api';
import { colores, fechaHora } from '../lib/tema';
import { Boton, Cargando, Tarjeta, Vacio, estilos } from '../componentes/Ui';

export default function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState(null);

  const traer = useCallback(() => api('/notificaciones').then((datos) => setNotificaciones(datos.notificaciones)), []);

  useFocusEffect(
    useCallback(() => {
      traer();
    }, [traer]),
  );

  if (!notificaciones) return <Cargando />;

  const marcar = async (n) => {
    if (n.leida) return;
    await api(`/notificaciones/${n.id}/leida`, { metodo: 'PUT' });
    traer();
  };

  const marcarTodas = async () => {
    await api('/notificaciones/leidas', { metodo: 'PUT' });
    traer();
  };

  return (
    <ScrollView style={{ backgroundColor: colores.arena }} contentContainerStyle={propios.contenedor}>
      <Text style={estilos.titulo}>Notificaciones</Text>
      <Boton titulo="Marcar todas como leídas" variante="secundario" onPress={marcarTodas} />
      {notificaciones.length === 0 ? (
        <Vacio titulo="Sin novedades" detalle="Te avisamos cuando haya viajes u alertas." />
      ) : (
        notificaciones.map((n) => (
          <TouchableOpacity key={n.id} activeOpacity={0.85} onPress={() => marcar(n)}>
            <Tarjeta style={{ gap: 4, opacity: n.leida ? 0.7 : 1 }}>
              <View style={propios.fila}>
                <Text style={propios.titulo}>{n.titulo}</Text>
                {!n.leida ? <View style={propios.punto} /> : null}
              </View>
              <Text style={propios.cuerpo}>{n.cuerpo}</Text>
              <Text style={propios.suave}>{fechaHora(n.creadoEn)}</Text>
            </Tarjeta>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 32 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: 15, fontWeight: '700', color: colores.federal800, flexShrink: 1 },
  cuerpo: { fontSize: 13, color: colores.federal700 },
  suave: { fontSize: 11, color: colores.federal500 },
  punto: { width: 9, height: 9, borderRadius: 5, backgroundColor: colores.sol },
});

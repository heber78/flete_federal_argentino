import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../lib/api';
import { useAuth } from '../contexto/AuthContexto';
import { colores, fecha, pesos } from '../lib/tema';
import { Cargando, Tarjeta, estilos } from '../componentes/Ui';
import TarjetaViaje from '../componentes/TarjetaViaje';

export default function Inicio({ navigation }) {
  const { usuario } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [hoy, setHoy] = useState([]);
  const [ofrecidos, setOfrecidos] = useState([]);
  const [refrescando, setRefrescando] = useState(false);

  const traer = useCallback(async () => {
    const [r, h, o] = await Promise.all([
      api('/viajes/resumen'),
      api('/viajes?filtro=hoy'),
      api('/viajes?filtro=ofrecidos'),
    ]);
    setResumen(r);
    setHoy(h.viajes);
    setOfrecidos(o.viajes);
  }, []);

  useFocusEffect(
    useCallback(() => {
      traer();
    }, [traer]),
  );

  const refrescar = async () => {
    setRefrescando(true);
    await traer().catch(() => {});
    setRefrescando(false);
  };

  if (!resumen) return <Cargando />;

  return (
    <ScrollView
      style={{ backgroundColor: colores.arena }}
      contentContainerStyle={propios.contenedor}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} />}
    >
      <Text style={estilos.titulo}>Hola, {usuario.nombre}</Text>
      <Text style={{ color: colores.federal500, fontSize: 13 }}>
        {usuario.localidad}, {usuario.provincia}
      </Text>

      <View style={propios.grilla}>
        {[
          ['Viajes hoy', resumen.viajesHoy],
          ['Disponibles', resumen.ofrecidos],
          ['Entregados (mes)', resumen.entregadosMes],
          ['Km del mes', resumen.kilometrosMes],
        ].map(([titulo, valor]) => (
          <Tarjeta key={titulo} style={propios.celda}>
            <Text style={propios.numero}>{valor}</Text>
            <Text style={propios.etiqueta}>{titulo}</Text>
          </Tarjeta>
        ))}
      </View>

      <Tarjeta style={{ backgroundColor: colores.federal800, borderColor: colores.federal800 }}>
        <Text style={{ color: colores.federal300, fontSize: 12, fontWeight: '700' }}>FACTURADO EN EL MES</Text>
        <Text style={{ color: colores.blanco, fontSize: 26, fontWeight: '800' }}>{pesos(resumen.facturadoMes)}</Text>
      </Tarjeta>

      {resumen.documentosPorVencer?.length ? (
        <Tarjeta style={{ backgroundColor: '#fdf0cd', borderColor: '#f3d98b', gap: 4 }}>
          <Text style={{ fontWeight: '800', color: '#8a6100' }}>Documentación a revisar</Text>
          {resumen.documentosPorVencer.map((d) => (
            <Text key={d.tipo} style={{ color: '#8a6100', fontSize: 13 }}>
              {d.tipo} · vence {fecha(d.venceEn)}
            </Text>
          ))}
        </Tarjeta>
      ) : null}

      <Text style={propios.seccion}>Viajes de hoy</Text>
      {hoy.length === 0 ? (
        <Text style={{ color: colores.federal500, fontSize: 13 }}>No tenés viajes programados para hoy.</Text>
      ) : (
        hoy.map((v) => <TarjetaViaje key={v.id} viaje={v} onPress={() => navigation.navigate('DetalleViaje', { id: v.id })} />)
      )}

      <Text style={propios.seccion}>Viajes disponibles</Text>
      {ofrecidos.slice(0, 3).map((v) => (
        <TarjetaViaje key={v.id} viaje={v} onPress={() => navigation.navigate('DetalleViaje', { id: v.id })} />
      ))}
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 32 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  celda: { flexGrow: 1, flexBasis: '46%', paddingVertical: 14 },
  numero: { fontSize: 22, fontWeight: '800', color: colores.federal800 },
  etiqueta: { fontSize: 12, color: colores.federal500 },
  seccion: { fontSize: 16, fontWeight: '800', color: colores.federal800, marginTop: 8 },
});

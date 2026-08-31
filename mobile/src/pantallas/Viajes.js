import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../lib/api';
import { colores } from '../lib/tema';
import { Cargando, Vacio } from '../componentes/Ui';
import TarjetaViaje from '../componentes/TarjetaViaje';

const FILTROS = [
  ['ofrecidos', 'Disponibles'],
  ['hoy', 'Hoy'],
  ['proximos', 'Próximos'],
  ['historial', 'Historial'],
];

export default function Viajes({ navigation }) {
  const [filtro, setFiltro] = useState('ofrecidos');
  const [viajes, setViajes] = useState(null);

  const traer = useCallback(
    () => api(`/viajes?filtro=${filtro}`).then((datos) => setViajes(datos.viajes)),
    [filtro],
  );

  useFocusEffect(
    useCallback(() => {
      setViajes(null);
      traer();
    }, [traer]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colores.arena }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={propios.filtros}>
        {FILTROS.map(([clave, texto]) => (
          <TouchableOpacity
            key={clave}
            onPress={() => setFiltro(clave)}
            style={[propios.filtro, filtro === clave && { backgroundColor: colores.federal800, borderColor: colores.federal800 }]}
          >
            <Text style={[propios.filtroTexto, filtro === clave && { color: colores.blanco }]}>{texto}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {viajes === null ? (
        <Cargando />
      ) : (
        <FlatList
          data={viajes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
          ListEmptyComponent={<Vacio titulo="No hay viajes" detalle="Probá con otro filtro." />}
          renderItem={({ item }) => (
            <TarjetaViaje viaje={item} onPress={() => navigation.navigate('DetalleViaje', { id: item.id })} />
          )}
        />
      )}
    </View>
  );
}

const propios = StyleSheet.create({
  filtros: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  filtro: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colores.federal100,
    backgroundColor: colores.blanco,
    paddingHorizontal: 14,
    paddingVertical: 7,
    height: 34,
  },
  filtroTexto: { fontSize: 13, fontWeight: '700', color: colores.federal700 },
});

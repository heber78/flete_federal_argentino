import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../lib/api';
import { colores, fecha, kilos } from '../lib/tema';
import { Cargando, Tarjeta, Vacio, estilos } from '../componentes/Ui';

export default function Vehiculos() {
  const [vehiculos, setVehiculos] = useState(null);

  useFocusEffect(
    useCallback(() => {
      api('/vehiculos').then((datos) => setVehiculos(datos.vehiculos));
    }, []),
  );

  if (!vehiculos) return <Cargando />;

  return (
    <ScrollView style={{ backgroundColor: colores.arena }} contentContainerStyle={propios.contenedor}>
      <Text style={estilos.titulo}>Mi flota</Text>
      {vehiculos.length === 0 ? (
        <Vacio titulo="Sin vehículos" detalle="Cargá tus unidades desde la web." />
      ) : (
        vehiculos.map((v) => (
          <Tarjeta key={v.id} style={{ gap: 4 }}>
            <Text style={propios.patente}>{v.patente}</Text>
            <Text style={propios.texto}>
              {v.marca} {v.modelo} ({v.anio})
            </Text>
            <Text style={propios.suave}>
              {v.tipo} · {v.carroceria}
            </Text>
            <Text style={propios.suave}>
              {kilos(v.capacidadKg)} · {v.capacidadM3 ? `${v.capacidadM3} m³` : '—'}
            </Text>
            <View style={propios.divisor} />
            <Text style={propios.suave}>
              Póliza {v.polizaNumero} ({v.polizaCompania}) vence {fecha(v.polizaVence)}
            </Text>
            <Text style={propios.suave}>RTO vence {fecha(v.rtoVence)}</Text>
            {v.habilitacionSenasa ? <Text style={propios.suave}>Habilitación SENASA vigente</Text> : null}
          </Tarjeta>
        ))
      )}
    </ScrollView>
  );
}

const propios = StyleSheet.create({
  contenedor: { padding: 16, gap: 12, paddingBottom: 32 },
  patente: { fontSize: 18, fontWeight: '800', color: colores.federal800, letterSpacing: 1 },
  texto: { fontSize: 14, color: colores.federal700 },
  suave: { fontSize: 12, color: colores.federal500 },
  divisor: { height: 1, backgroundColor: colores.federal100, marginVertical: 4 },
});

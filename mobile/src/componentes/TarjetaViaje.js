import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores, fechaHora, kilos, pesos } from '../lib/tema';
import { EstadoChip, estilos } from './Ui';

export default function TarjetaViaje({ viaje, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[estilos.tarjeta, propios.contenedor]}>
      <View style={propios.fila}>
        <Text style={propios.codigo}>{viaje.codigo}</Text>
        <EstadoChip estado={viaje.estado} />
      </View>
      <Text style={propios.cliente}>{viaje.clienteNombre}</Text>

      <View style={propios.ruta}>
        <View style={propios.punto}>
          <View style={[propios.bullet, { backgroundColor: colores.federal700 }]} />
          <Text style={propios.lugar}>
            {viaje.origenLocalidad}, {viaje.origenProvincia}
          </Text>
        </View>
        <View style={propios.linea} />
        <View style={propios.punto}>
          <View style={[propios.bullet, { backgroundColor: colores.sol }]} />
          <Text style={propios.lugar}>
            {viaje.destinoLocalidad}, {viaje.destinoProvincia}
          </Text>
        </View>
      </View>

      <View style={propios.metaFila}>
        <Text style={propios.meta}>{fechaHora(viaje.retiroDesde)}</Text>
        <Text style={propios.meta}>{kilos(viaje.pesoKg)}</Text>
        <Text style={propios.meta}>{viaje.distanciaKm ? `${viaje.distanciaKm} km` : '—'}</Text>
      </View>

      <Text style={propios.tarifa}>{pesos(viaje.tarifa)}</Text>
    </TouchableOpacity>
  );
}

const propios = StyleSheet.create({
  contenedor: { gap: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codigo: { fontSize: 13, fontWeight: '800', color: colores.federal500 },
  cliente: { fontSize: 16, fontWeight: '700', color: colores.federal800 },
  ruta: { gap: 4 },
  punto: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bullet: { width: 9, height: 9, borderRadius: 5 },
  linea: { width: 1, height: 12, marginLeft: 4, backgroundColor: colores.federal100 },
  lugar: { fontSize: 14, color: colores.federal700, flexShrink: 1 },
  metaFila: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  meta: { fontSize: 12, color: colores.federal500 },
  tarifa: { fontSize: 18, fontWeight: '800', color: colores.federal800 },
});

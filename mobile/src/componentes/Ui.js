import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colores, ESTADOS } from '../lib/tema';

export function EstadoChip({ estado }) {
  const config = ESTADOS[estado] || { texto: estado, fondo: colores.federal100, color: colores.federal700 };
  return (
    <View style={[estilos.chip, { backgroundColor: config.fondo }]}>
      <Text style={[estilos.chipTexto, { color: config.color }]}>{config.texto}</Text>
    </View>
  );
}

export function Boton({ titulo, onPress, variante = 'primario', deshabilitado = false }) {
  const fondo = {
    primario: colores.federal800,
    sol: colores.sol,
    secundario: colores.blanco,
    peligro: colores.rojo,
  }[variante];
  const color = variante === 'secundario' ? colores.federal800 : variante === 'sol' ? colores.federal900 : colores.blanco;
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={deshabilitado}
      style={[
        estilos.boton,
        { backgroundColor: fondo, opacity: deshabilitado ? 0.5 : 1 },
        variante === 'secundario' && { borderWidth: 1, borderColor: colores.federal100 },
      ]}
    >
      <Text style={[estilos.botonTexto, { color }]}>{titulo}</Text>
    </TouchableOpacity>
  );
}

export function Tarjeta({ children, style }) {
  return <View style={[estilos.tarjeta, style]}>{children}</View>;
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <View style={estilos.centro}>
      <ActivityIndicator color={colores.federal700} />
      <Text style={estilos.textoSuave}>{texto}</Text>
    </View>
  );
}

export function Vacio({ titulo, detalle }) {
  return (
    <View style={estilos.centro}>
      <Text style={estilos.vacioTitulo}>{titulo}</Text>
      {detalle ? <Text style={estilos.textoSuave}>{detalle}</Text> : null}
    </View>
  );
}

export function Alerta({ children, tipo = 'error' }) {
  if (!children) return null;
  const paleta = {
    error: { fondo: '#fde2e2', color: '#b91c1c' },
    exito: { fondo: '#d7f5e9', color: '#046c4e' },
  }[tipo];
  return (
    <View style={[estilos.alerta, { backgroundColor: paleta.fondo }]}>
      <Text style={{ color: paleta.color, fontSize: 13 }}>{children}</Text>
    </View>
  );
}

export const estilos = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  chipTexto: { fontSize: 11, fontWeight: '700' },
  boton: { borderRadius: 14, paddingVertical: 13, alignItems: 'center', justifyContent: 'center' },
  botonTexto: { fontSize: 15, fontWeight: '700' },
  tarjeta: {
    backgroundColor: colores.blanco,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colores.federal100,
  },
  centro: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 6 },
  textoSuave: { color: colores.federal500, fontSize: 13, textAlign: 'center' },
  vacioTitulo: { color: colores.federal800, fontSize: 16, fontWeight: '700' },
  alerta: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  etiqueta: { fontSize: 12, fontWeight: '700', color: colores.federal700, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colores.federal100,
    backgroundColor: colores.blanco,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colores.federal900,
  },
  titulo: { fontSize: 20, fontWeight: '800', color: colores.federal800 },
});

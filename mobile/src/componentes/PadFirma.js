import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colores } from '../lib/tema';

const ANCHO = 320;
const ALTO = 160;

export default function PadFirma({ onCambio }) {
  const [trazos, setTrazos] = useState([]);
  const [enCurso, setEnCurso] = useState('');
  const actual = useRef([]);

  const emitir = (todos) => {
    if (todos.length === 0) return onCambio(null);
    const paths = todos.map((t) => `<path d="${t}" stroke="#0b2545" stroke-width="2" fill="none"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}">${paths}</svg>`;
    onCambio(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evento) => {
          const { locationX, locationY } = evento.nativeEvent;
          actual.current = [`M${locationX.toFixed(1)},${locationY.toFixed(1)}`];
          setEnCurso(actual.current.join(' '));
        },
        onPanResponderMove: (evento) => {
          const { locationX, locationY } = evento.nativeEvent;
          actual.current.push(`L${locationX.toFixed(1)},${locationY.toFixed(1)}`);
          setEnCurso(actual.current.join(' '));
        },
        onPanResponderRelease: () => {
          const trazo = actual.current.join(' ');
          actual.current = [];
          setEnCurso('');
          setTrazos((prev) => {
            const todos = [...prev, trazo];
            emitir(todos);
            return todos;
          });
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const limpiar = () => {
    setTrazos([]);
    setEnCurso('');
    actual.current = [];
    onCambio(null);
  };

  return (
    <View style={{ gap: 6 }}>
      <View style={propios.lienzo} {...responder.panHandlers}>
        <Svg width="100%" height={ALTO}>
          {trazos.map((d, indice) => (
            <Path key={indice} d={d} stroke={colores.federal800} strokeWidth={2} fill="none" />
          ))}
          {enCurso ? <Path d={enCurso} stroke={colores.federal800} strokeWidth={2} fill="none" /> : null}
        </Svg>
      </View>
      <TouchableOpacity onPress={limpiar}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: colores.federal500 }}>Borrar firma</Text>
      </TouchableOpacity>
    </View>
  );
}

const propios = StyleSheet.create({
  lienzo: {
    height: ALTO,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colores.federal300,
    backgroundColor: colores.blanco,
    overflow: 'hidden',
  },
});

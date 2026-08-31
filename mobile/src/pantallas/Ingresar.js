import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../contexto/AuthContexto';
import { colores } from '../lib/tema';
import { Alerta, Boton, estilos } from '../componentes/Ui';

export default function Ingresar() {
  const { ingresar } = useAuth();
  const [email, setEmail] = useState('conductor@fletefederal.com.ar');
  const [password, setPassword] = useState('flete1234');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    setError('');
    setEnviando(true);
    try {
      await ingresar(email.trim().toLowerCase(), password);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={propios.contenedor}>
        <Image source={require('../../assets/logo.png')} style={propios.logo} resizeMode="contain" />
        <Text style={propios.titulo}>Flete Federal Argentino</Text>
        <Text style={propios.subtitulo}>Logística integral nacional · Portal de conductores</Text>

        <View style={{ gap: 12, width: '100%' }}>
          <Alerta>{error}</Alerta>
          <View>
            <Text style={estilos.etiqueta}>Correo electrónico</Text>
            <TextInput
              style={estilos.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="conductor@ejemplo.com.ar"
            />
          </View>
          <View>
            <Text style={estilos.etiqueta}>Contraseña</Text>
            <TextInput style={estilos.input} value={password} onChangeText={setPassword} secureTextEntry />
          </View>
          <Boton titulo={enviando ? 'Ingresando…' : 'Ingresar'} onPress={enviar} deshabilitado={enviando} />
        </View>

        <Text style={propios.pie}>Demo: conductor@fletefederal.com.ar / flete1234</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const propios = StyleSheet.create({
  contenedor: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12, backgroundColor: colores.arena },
  logo: { width: 180, height: 120 },
  titulo: { fontSize: 22, fontWeight: '800', color: colores.federal800, textAlign: 'center' },
  subtitulo: { fontSize: 13, color: colores.federal500, textAlign: 'center', marginBottom: 12 },
  pie: { fontSize: 12, color: colores.federal500, marginTop: 12, textAlign: 'center' },
});

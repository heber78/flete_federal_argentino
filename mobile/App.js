import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/contexto/AuthContexto';
import { Cargando } from './src/componentes/Ui';
import { colores } from './src/lib/tema';
import DetalleViaje from './src/pantallas/DetalleViaje';
import Documentos from './src/pantallas/Documentos';
import Ingresar from './src/pantallas/Ingresar';
import Inicio from './src/pantallas/Inicio';
import Notificaciones from './src/pantallas/Notificaciones';
import Perfil from './src/pantallas/Perfil';
import Vehiculos from './src/pantallas/Vehiculos';
import Viajes from './src/pantallas/Viajes';

const Tabs = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const ICONOS = {
  Inicio: 'home',
  Viajes: 'cube',
  Vehiculos: 'car',
  Documentos: 'document-text',
  Perfil: 'person',
};

function Pestanas() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colores.federal800 },
        headerTintColor: colores.blanco,
        tabBarActiveTintColor: colores.federal800,
        tabBarInactiveTintColor: colores.federal300,
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONOS[route.name]} color={color} size={size} />,
      })}
    >
      <Tabs.Screen
        name="Inicio"
        component={Inicio}
        options={({ navigation }) => ({
          title: 'Flete Federal Argentino',
          headerRight: () => (
            <Ionicons
              name="notifications-outline"
              color={colores.blanco}
              size={22}
              style={{ marginRight: 16 }}
              onPress={() => navigation.navigate('Notificaciones')}
            />
          ),
        })}
      />
      <Tabs.Screen name="Viajes" component={Viajes} />
      <Tabs.Screen name="Vehiculos" component={Vehiculos} options={{ title: 'Vehículos' }} />
      <Tabs.Screen name="Documentos" component={Documentos} />
      <Tabs.Screen name="Perfil" component={Perfil} />
    </Tabs.Navigator>
  );
}

function Raiz() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <Cargando texto="Cargando Flete Federal Argentino…" />;

  return (
    <NavigationContainer>
      {usuario ? (
        <Stack.Navigator
          screenOptions={{ headerStyle: { backgroundColor: colores.federal800 }, headerTintColor: colores.blanco }}
        >
          <Stack.Screen name="Pestanas" component={Pestanas} options={{ headerShown: false }} />
          <Stack.Screen name="DetalleViaje" component={DetalleViaje} options={{ title: 'Detalle del viaje' }} />
          <Stack.Screen name="Notificaciones" component={Notificaciones} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Ingresar" component={Ingresar} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AuthProvider>
        <Raiz />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

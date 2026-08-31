# Flete Federal Argentino

Plataforma de logística para conductores y transportistas de Argentina: backend propio (API + base de datos), web app responsive y app móvil.

```
server/   API Node.js + Express + Prisma + SQLite
web/      Web app React + Vite + Tailwind
mobile/   App móvil Expo (React Native)
assets/   Logo de la marca
```

## Puesta en marcha

### 1. Backend

```bash
cd server
cp .env.example .env
npm install
npm run setup     # genera el cliente Prisma, crea la base y carga datos de ejemplo
npm run dev       # http://localhost:4000
```

### 2. Web

```bash
cd web
npm install
npm run dev       # http://localhost:5173 (proxy /api -> localhost:4000)
```

### 3. Móvil

```bash
cd mobile
npm install
npm start         # Expo Go / emulador
```

La API del móvil se configura con `EXPO_PUBLIC_API_URL` (por defecto `http://10.0.2.2:4000/api`, que es `localhost` visto desde el emulador de Android).

## Usuario de demostración

```
conductor@fletefederal.com.ar / flete1234
```

## Funcionalidad

- Registro e ingreso de conductores con JWT, recuperación de contraseña.
- Panel con viajes de hoy, disponibles, facturación del mes en pesos, kilómetros y alertas de documentación.
- Viajes ofrecidos, de hoy, próximos e historial; aceptar (con asignación de vehículo y control de capacidad), rechazar con motivo, avanzar estados (`ofrecido → aceptado → en_curso → en_transito → entregado`).
- Detalle con mapa (OpenStreetMap), datos de retiro y entrega, navegación, contacto por teléfono y WhatsApp, seguimiento de eventos y posiciones GPS.
- Registro de entrega con nombre y DNI del receptor, firma digital y remito conformado.
- Flota: patentes argentinas (formato viejo `AAA123` y Mercosur `AA123AA`), tipo, carrocería, capacidad en kg/m³, póliza, RTO y habilitación SENASA.
- Documentación: Licencia Nacional de Conducir con categoría, LiNTI, CNRT, cédula verde/azul, póliza, RTO, carga peligrosa y libreta sanitaria, con estado de vigencia.
- Notificaciones, perfil, disponibilidad y estadísticas del conductor.

## Adaptación a Argentina

Provincias y localidades argentinas, validación de CUIT/CUIL con dígito verificador (módulo 11), validación de patentes en ambos formatos, moneda ARS y formatos `es-AR`, y nomenclatura local del transporte (semirremolque, acoplado, chasis, sider, furgón, tolva, jaula hacienda, portacontenedor, etc.).

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/auth/registro` | Alta de conductor |
| POST | `/api/auth/login` | Ingreso |
| POST | `/api/auth/recuperar` | Recuperación de contraseña |
| GET | `/api/auth/yo` | Usuario autenticado |
| GET | `/api/catalogos` | Provincias, tipos de vehículo, carrocerías, documentos |
| GET | `/api/viajes` | Listado por filtro (`ofrecidos`, `hoy`, `proximos`, `activos`, `historial`) |
| GET | `/api/viajes/resumen` | Métricas del panel |
| GET | `/api/viajes/:id` | Detalle con eventos y posiciones |
| POST | `/api/viajes/:id/aceptar` | Aceptar y asignar vehículo |
| POST | `/api/viajes/:id/rechazar` | Rechazar con motivo |
| POST | `/api/viajes/:id/avanzar` | Avanzar de estado |
| POST | `/api/viajes/:id/entregar` | Entrega con firma del receptor |
| POST | `/api/viajes/:id/posicion` | Reportar posición GPS |
| GET/POST/PUT/DELETE | `/api/vehiculos` | Flota |
| GET/POST/PUT/DELETE | `/api/documentos` | Documentación |
| GET/PUT | `/api/perfil` | Perfil y contraseña |
| GET/PUT | `/api/notificaciones` | Notificaciones |

## Verificación

```bash
cd server && npm run lint
cd web && npm run lint && npm run build
cd mobile && npm run lint
```

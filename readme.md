# Pancho Food

Aplicación móvil para explorar productos alimenticios por categorías, marcas y etiquetas, buscar productos mediante su código de barras y guardar favoritos. La información de los productos se consulta en la API pública de [Open Food Facts](https://world.openfoodfacts.org/).

Proyecto final de Taller de Nuevas Tecnologías 2026 (UNTDF).

**Docente:** Leonel Ezequiel Viera

**Autor/a:** Belinda Yucra

## Funcionalidades

- Explorar productos por categorías, marcas y etiquetas.
- Buscar productos por código de barras o escanearlo con la cámara.
- Registrarse e iniciar sesión con correo electrónico y contraseña.
- Guardar favoritos y sincronizarlos entre sesiones mediante Supabase.

## Tecnologías

- React Native, Expo y Expo Router.
- Supabase Auth, Postgres y Realtime.
- TanStack Query.
- AsyncStorage.
- Open Food Facts.

## Puesta en marcha

### Requisitos

- Node.js y npm.
- Git.
- Un proyecto de Supabase.
- Expo Go para probar en un dispositivo, o Xcode / Android Studio para usar simuladores o emuladores.

### Instalación y configuración

Cloná el repositorio e instalá las dependencias:

```bash
git clone https://github.com/ibelinday/PanchoFood.git
cd PanchoFood
npm ci
```

Creá el archivo local de variables de entorno a partir del ejemplo:

```bash
cp .env.example .env.local
```

Completá `.env.local` con la URL de tu proyecto de Supabase y su clave pública:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=<URL_DEL_PROYECTO>
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<CLAVE_PUBLICA>
```

En el panel de Supabase, verificá que esté habilitado el proveedor **Email**. Luego, en **SQL Editor**, ejecutá el contenido de `supabase/migrations/20261129000000_product_favorites.sql`. La migración crea la tabla de favoritos, habilita Row Level Security (RLS) y agrega la tabla a la publicación de Realtime.

Open Food Facts se configura por defecto. `EXPO_PUBLIC_API_URL` es opcional y solo hace falta si querés cambiar la URL de la API.

### Iniciar la aplicación

```bash
npm run start
```

Desde la terminal de Expo, podés abrir la aplicación en un simulador o emulador, en la web, o escanear el código QR con Expo Go.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run start` | Inicia Expo. |
| `npm run android` | Ejecuta la aplicación en Android. |
| `npm run ios` | Ejecuta la aplicación en iOS. |
| `npm run web` | Inicia la aplicación para navegador. |

## Estructura del proyecto

```text
app/        Pantallas y rutas de Expo Router
src/        Componentes, servicios, hooks y datos
supabase/   Migraciones SQL
```

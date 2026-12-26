# Antologia Training Manager — integración Supabase

## Archivos incluidos
- `package.json`: añade `@supabase/supabase-js`.
- `src/lib/supabase.js`: crea el cliente Supabase con variables de entorno.
- `src/auth.css`: estilos de la pantalla de acceso.
- `src/App.jsx`: autenticación, sincronización y persistencia en Supabase.

## Instalación
1. Copia estos archivos en las mismas rutas de tu proyecto, reemplazando los existentes.
2. Ejecuta `npm install`.
3. Configura en Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Haz un nuevo deploy.

## Importante
- No reemplaces `src/styles.css`; se conserva tu hoja de estilos actual.
- La primera cuenta que inicie sesión podrá crear una cuenta desde la pantalla de acceso.
- Si la cuenta Supabase está vacía, la app migra los datos disponibles en `localStorage`.
- Si la cuenta ya tiene datos remotos, la app conserva una copia de los datos locales en `localStorage` y carga los datos de Supabase.
- No se incluye ninguna Secret key ni `service_role`.
- La tabla `exercises` y la tabla `workouts` deben tener las políticas RLS que se configuraron anteriormente.

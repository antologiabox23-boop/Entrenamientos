# Antologia Box — Training Manager

MVP independiente para gestionar biblioteca de ejercicios, entrenamientos y frecuencia de uso.

## Identidad visual
Reutiliza la paleta del sistema Antologia Box:
- Primario: `#27F9D4`
- Secundario: `#FF729F`
- Acento: `#F0F66E`
- Fondo: `#273043`
- Tipografías: Inter y Outfit

## Ejecutar localmente
Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
```

## Pruebas
```bash
npm test
```

## Compilar
```bash
npm run build
```

## Estado de esta entrega
- Dashboard con indicadores.
- Biblioteca con búsqueda, filtro y alta de ejercicios.
- Registro de entrenamientos con selección de ejercicios.
- Seguimiento de frecuencia de uso.
- Importación y exportación JSON.
- Persistencia local en el navegador para validar el flujo de trabajo.

## Próxima etapa antes de publicar con datos reales
Conectar Supabase:
1. Crear proyecto Supabase.
2. Activar autenticación de un solo usuario administrador.
3. Crear tablas `exercises`, `workouts` y `workout_items`.
4. Aplicar políticas RLS para que solo el usuario administrador pueda leer y escribir.
5. Migrar el almacenamiento local a Supabase.
6. Configurar variables de entorno en Vercel.

**No usar este MVP local para datos sensibles ni como sistema multi-dispositivo hasta conectar Supabase y habilitar autenticación.**

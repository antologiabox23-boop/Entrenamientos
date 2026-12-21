# Box Trainer · Gestión de entrenamientos

Aplicación web (un solo archivo `index.html`) para administrar, planificar y hacer seguimiento de los entrenamientos de un centro de acondicionamiento físico.

## Funciones
- **Sesiones**: alta/edición manual, importación de JSON, duplicar, marcar realizada/planificada, eliminar.
- **Ejercicios**: buscador por movimiento principal con normalización (p. ej. `9 box jumps`, `BOX JUMPS`, `box jump medio` → **Salto a cajón**; `Peso muerto solo repeticiones crecientes` → **Peso muerto**; `21 hang power clean` → **Cargada**; `Clean & Jerk 70% PC` → **Cargada y envión**).
- **Progresiones**: escalera Regresión → Base → P1 → P2 → Meta para 24 ejercicios, con métrica, criterio para avanzar y regresión si falla. Toca un paso para fijar tu nivel actual.
- **Plan**: próximas sesiones, balance de patrones (14 días), ejercicios sin usar, proyección de volumen semanal.
- **Generador**: crea la sesión completa a partir del WOD (activación → movilidad → fortalecimiento → activación específica → WOD → estiramiento) con control de tiempo.
- **Datos**: respaldo JSON, CSV, importación de múltiples formatos, fusión manual de ejercicios no reconocidos, borrado y datos de ejemplo.

Los datos (sesiones, fusiones y niveles de progresión) se guardan en `localStorage`. **Exporta un respaldo periódicamente.**

## Deploy en GitHub Pages
1. Crea un repositorio y sube `index.html` y `README.md`.
2. **Settings → Pages → Source: Deploy from branch → Branch: `main` (root) → Save**.
3. En 1–2 minutos la app estará en `https://<usuario>.github.io/<repo>/`.
4. Ábrela, impórtala desde **Datos** o pulsa **Cargar sesiones de ejemplo**.

## Formatos de importación aceptados
- Respaldo de esta app: `{ "app":"fctrainer", "sessions":[…], "levels":{…} }`
- Export del registro: `{ "draft": {…}, "library":[{"data":{…}}] }`
- Export del generador: `{ "sections":[…] }`
- Array del almacén: `[ { "t":"…", "d":"2026-11-10", "p":"Afri", "s":[ {"n":"WOD","i":[["RUN 400 METERS","","1"]]} ] } ]`

Los duplicados (misma fecha + título + bloques + nº de ítems) se omiten.

## Progresiones integradas (24 ejercicios)

| Categoría | Ejercicios |
|---|---|
| Gimnásticos | Pull-up, Push-up, Burpee, Box Jump, Handstand Push-up, Handstand walk, Wall walk, Toes-to-bar, Rope Climb, Muscle-up |
| Resistencia | Row (remo), Run, Double Under, Kettlebell Swing, Wall Ball |
| Halterofilia | Air Squat, Deadlift, Snatch, Thruster, Clean & Jerk, Pistol Squat, Front Squat, Back Squat, Clean |

Cada uno con 5 niveles (Regresión → Base → Progresión 1 → Progresión 2 → Meta), métrica, criterio para avanzar y regresión si falla. El nivel actual se guarda en el navegador y se muestra en el detalle del ejercicio y en la lista de ejercicios.
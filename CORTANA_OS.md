# CORTANA OS — Spec v1.1
> App nativa de escritorio para macOS · Tauri 2.x · React 18 · Zustand · SQLite · llama3.2:3b via Ollama
> Autor: Gibran | Última actualización: Enero 2026

---

## 0. VISIÓN GENERAL

**CortanaOS** es un Centro de Comando Personal en forma de app nativa para macOS. Integra gestión de proyectos, dieta, ejercicio, salud mental, sueño y recordatorios — todo orquestado por **Cortana**, una coach/secretaria de IA local alimentada por `llama3.2:3b` via Ollama.

### Principios no negociables

- **Local-first**: Todos los datos en SQLite local. Cero cloud.
- **Cortana como eje**: No es un chatbot aparte. Es la capa de inteligencia conectada a todos los módulos.
- **Dark mode siempre activo**.
- **Código senior**: modular, limpio, tipado, con separación clara de responsabilidades. Cada módulo debe poder crecer sin romper los demás.
- **Listo para escalar**: El MVP cierra el scope mínimo, pero la arquitectura anticipa features futuras (job tracker, Google Calendar, etc.).

### Bóveda Obsidian

El usuario ya tiene **Obsidian instalado** con una bóveda en `~/BovedaCortana/`.
Cortana lee y escribe en esta carpeta directamente (son archivos `.md` planos).
Obsidian actúa como viewer/editor humano. Cortana actúa como writer programático.

```
~/BovedaCortana/
├── Projects/
│   ├── cosmo-tarot.md
│   └── [proyecto].md      ← Un archivo por proyecto
├── Diet/
│   └── notes.md           ← Notas libres de dieta (no datos estructurados)
└── Journal/
    └── [YYYY-MM-DD].md    ← Entradas de introspección/ideas del mood tracker
```

**Regla clara de qué vive dónde:**
- **SQLite** → datos estructurados: inventario, rotación de dieta, mood numérico, horas de sueño, métricas, rutinas de gym, medicamentos.
- **BovedaCortana `.md`** → textos narrativos: logs de sesiones de proyectos, reflexiones, ideas, notas libres.

---

## 1. STACK TÉCNICO

| Capa | Tecnología | Razón |
|---|---|---|
| App nativa macOS | **Tauri 2.x** | Ligero vs Electron, Rust backend, binarios nativos |
| Frontend UI | **React 18 + Vite** | Familiar, rápido, ecosistema rico |
| Estado global | **Zustand** | Mismo patrón que proyectos anteriores del usuario |
| Base de datos | **SQLite** via `tauri-plugin-sql` | Local, sin servidor, un archivo portable |
| Logs narrativos | **Archivos `.md`** en `~/BovedaCortana/` | Compatible con Obsidian, versionable en GitHub |
| IA local | **Ollama + llama3.2:3b** | Ya instalado, 2GB RAM, funciona offline |
| PDF parsing | **pdf.js** en WebView + Tauri command | Sin Node.js externo |
| Voz | **macOS `say -v Paulina`** via Tauri shell | Voz femenina en español, nativo |
| Notificaciones visuales | **Tauri notification plugin** | Banners nativos macOS |

### 1.1 Estructura de carpetas del proyecto

```
cortana-os/
├── src-tauri/
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── src/
│       ├── main.rs
│       ├── db/
│       │   ├── mod.rs               # Pool de conexión SQLite
│       │   ├── schema.sql           # DDL completo — fuente de verdad
│       │   └── migrations/          # Migraciones versionadas (001_init.sql, etc.)
│       ├── commands/
│       │   ├── mod.rs               # Re-exports de todos los commands
│       │   ├── cortana.rs           # Bridge con Ollama
│       │   ├── diet.rs              # PDF parsing + plantillas + inventario
│       │   ├── projects.rs          # CRUD proyectos + sync GitHub + escritura .md
│       │   ├── gym.rs               # Rutinas + logs + swap de plan
│       │   ├── health.rs            # Mood + sueño
│       │   └── reminders.rs         # Medicamentos + recordatorios + voz
│       └── utils/
│           ├── voice.rs             # Wrapper macOS `say`
│           ├── vault.rs             # Lectura/escritura BovedaCortana
│           └── ollama.rs            # Cliente HTTP para Ollama API
├── src/
│   ├── main.tsx
│   ├── App.tsx                      # Router + layout raíz
│   ├── store/
│   │   ├── cortana.store.ts         # Estado del chat de Cortana
│   │   ├── diet.store.ts
│   │   ├── projects.store.ts
│   │   ├── gym.store.ts
│   │   └── health.store.ts
│   ├── views/
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── CalendarDay.tsx      # Vista día
│   │   │   ├── CalendarWeek.tsx     # Vista semana
│   │   │   └── CalendarMonth.tsx    # Vista mes
│   │   ├── Diet/
│   │   │   ├── Diet.tsx
│   │   │   ├── TodayMeals.tsx
│   │   │   ├── Templates.tsx
│   │   │   ├── Inventory.tsx
│   │   │   └── UploadPDF.tsx
│   │   ├── Projects/
│   │   │   ├── Projects.tsx
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectDetail.tsx
│   │   │   └── GanttChart.tsx
│   │   └── Health/
│   │       ├── Health.tsx
│   │       ├── MoodTracker.tsx
│   │       ├── SleepTracker.tsx
│   │       └── Medications.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopNav.tsx
│   │   │   └── CortanaFAB.tsx       # Botón flotante siempre visible
│   │   ├── cortana/
│   │   │   ├── CortanaPanel.tsx     # Panel lateral derecho
│   │   │   └── CortanaMessage.tsx   # Burbuja de mensaje
│   │   ├── calendar/
│   │   │   ├── DayCard.tsx          # Tarjeta de evento en calendario
│   │   │   └── EventModal.tsx       # Modal al hacer click en tarjeta
│   │   └── ui/
│   │       ├── Badge.tsx
│   │       ├── ProgressBar.tsx
│   │       ├── Slider.tsx           # Para mood 1-10
│   │       └── TimeInput.tsx        # Para sueño AM/PM
│   ├── hooks/
│   │   ├── useCortana.ts            # Hook para enviar mensajes a Cortana
│   │   ├── useCalendarView.ts       # Manejo de vista día/semana/mes
│   │   └── useReminders.ts          # Polling de recordatorios
│   ├── lib/
│   │   ├── tauri.ts                 # Wrappers tipados de invoke()
│   │   ├── dates.ts                 # Utilidades de fecha/hora
│   │   └── format.ts                # Formatters (AM/PM, duración, etc.)
│   └── styles/
│       ├── tokens.css               # CSS custom properties — única fuente de verdad de diseño
│       └── global.css
└── package.json
```

### 1.2 Convenciones de código

```typescript
// ✅ Correcto: Tauri command tipado
import { invoke } from '@tauri-apps/api/core'

type GetProjectsResult = {
  projects: Project[]
  error?: string
}

export const getProjects = (): Promise<GetProjectsResult> =>
  invoke<GetProjectsResult>('get_projects')

// ✅ Correcto: Store de Zustand tipado y modular
interface DietStore {
  templates: MealTemplate[]
  activeTemplate: MealTemplate | null
  inventory: InventoryItem[]
  isLoading: boolean
  // Acciones separadas de estado
  fetchTemplates: () => Promise<void>
  updateInventory: (item: Partial<InventoryItem>) => Promise<void>
}

// ✅ Correcto: Componente limpio con responsabilidad única
// Un componente = una responsabilidad
// Props tipadas siempre
// Sin lógica de negocio en el JSX
```

---

## 2. DISEÑO UI/UX

### 2.1 Paleta de colores (Dark Mode — siempre activo)

```css
/* src/styles/tokens.css — ÚNICA fuente de verdad */
:root {
  /* === Superficies === */
  --bg-base:       #09090F;   /* Fondo más oscuro — app background */
  --bg-surface:    #11111C;   /* Cards, panels */
  --bg-raised:     #1A1A2E;   /* Hover, inputs, dropdowns */
  --bg-overlay:    #22223A;   /* Modales, tooltips */

  /* === Bordes === */
  --border-subtle: #1E1E34;
  --border-default:#2A2A45;
  --border-strong: #3D3D60;

  /* === Texto === */
  --text-primary:  #EAEAF4;
  --text-secondary:#9898B8;
  --text-muted:    #55556A;
  --text-disabled: #33333F;

  /* === Módulos — Color de acento por sección === */
  --color-projects: #4F8EF7;   /* Azul eléctrico */
  --color-diet:     #3ECF8E;   /* Verde esmeralda */
  --color-gym:      #FF7043;   /* Naranja intenso */
  --color-mental:   #9C6FE4;   /* Violeta */
  --color-sleep:    #5E9EFF;   /* Azul cielo */
  --color-meds:     #FF4757;   /* Rojo sistema — crítico */
  --color-cortana:  #00D4FF;   /* Cyan — IA */

  /* === Gradientes por módulo === */
  --grad-projects: linear-gradient(135deg, #4F8EF7, #2D5BCC);
  --grad-diet:     linear-gradient(135deg, #3ECF8E, #1A9E65);
  --grad-gym:      linear-gradient(135deg, #FF7043, #CC3300);
  --grad-mental:   linear-gradient(135deg, #9C6FE4, #6B3DB8);
  --grad-cortana:  linear-gradient(135deg, #00D4FF, #0080CC);

  /* === Tipografía === */
  --font-display: 'JetBrains Mono', monospace;   /* Headers, labels de datos */
  --font-body:    'Inter', sans-serif;            /* UI general */

  /* === Espaciado === */
  --radius-sm:  6px;
  --radius-md:  10px;
  --radius-lg:  16px;
  --radius-xl:  24px;

  /* === Sombras === */
  --shadow-card:  0 2px 16px rgba(0,0,0,0.4);
  --shadow-modal: 0 8px 48px rgba(0,0,0,0.6);
}
```

### 2.2 Layout principal

```
┌─────────────────────────────────────────────────────────────┐
│  ◉ CORTANA OS    [Dashboard] [Diet] [Projects] [Health]     │  ← TopNav fixed
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                   CONTENIDO DEL TAB ACTIVO                  │
│                                                             │
│                                                      [🤖]  │  ← FAB Cortana
└─────────────────────────────────────────────────────────────┘
```

El **FAB de Cortana** (`[🤖]`) es un botón circular fijo en `bottom: 24px; right: 24px` que aparece en **todas las tabs**. Al hacer click, abre un panel lateral derecho de 380px (slide-in) sin reemplazar el contenido principal.

---

## 3. MÓDULO: DASHBOARD (Tab 1)

### 3.1 Vista de Calendario — 3 modos

El calendario tiene un selector de vista en la parte superior:

```
[Día]  [Semana]  [Mes]
```

**Todas las vistas muestran horas en formato 12h (AM/PM).**

---

#### Vista Día

```
┌─ Lunes 13 de Enero ─────────────────────────────────────┐
│ "Buenos días, Gibran. Anticoagulante pendiente." — Cortana│
├─────────────────────────────────────────────────────────┤
│  7:00 AM  │  💊 Anticoagulante [⚠ PENDIENTE]            │
│  8:00 AM  │  🥗 Desayuno — Huevos + avena (Plantilla B) │
│ 11:00 AM  │  🍎 Colación — Manzana + almendras          │
│ 12:30 PM  │  💪 Upper A — Espalda (90 min)              │
│  2:00 PM  │  🥗 Comida — Pechuga + arroz integral        │
│  5:00 PM  │  🍎 Colación — Yogurt griego                │
│  7:00 PM  │  🧘 Meditación — 30 min                     │
│  8:00 PM  │  🥗 Cena — Salmón + ensalada                │
│ 10:30 PM  │  🌙 Dormir (objetivo: 8h)                   │
└─────────────────────────────────────────────────────────┘
```

---

#### Vista Semana

Grid de 7 columnas (Lun–Dom). El día actual resaltado con borde de `--color-cortana`.
Cada celda muestra tarjetas apiladas por tipo con color de acento de su módulo.
Scroll vertical si hay muchos eventos.

```
         LUN 13    MAR 14    MIÉ 15    JUE 16    VIE 17    SÁB 18    DOM 19
7AM    │ 💊 Med  │ 💊 Med  │ 💊 Med  │ 💊 Med  │ 💊 Med  │ 💊 Med  │ 💊 Med  │
8AM    │ 🥗 Des  │ 🥗 Des  │ 🥗 Des  │ 🥗 Des  │ 🥗 Des  │ 🥗 Des  │ 🥗 Des  │
12:30PM│ 💪 UpperA│ 💪 LowerA│ 💪 Push │ 😴 DSCNS│ 💪 LowerB│ 💪 Pull?│ 😴 DSCNS│
```

---

#### Vista Mes

Grid de 4-5 semanas. Cada día es una celda pequeña con badges de colores indicando qué módulos tienen actividad ese día. Click en una celda → abre la Vista Día de esa fecha.

```
    Enero 2026
  L   M   M   J   V   S   D
          1   2   3   4   5
  6   7   8   9  10  11  12
 13  14  15  16  17  18  19   ← badges de colores por módulo
 20  21  22  23  24  25  26
 27  28  29  30  31
```

### 3.2 Tipos de tarjeta en el calendario

| Tipo | Color | Ícono | Info en tarjeta |
|---|---|---|---|
| Medicamento | `--color-meds` | 💊 | Nombre + hora. Badge pulsante si pendiente |
| Comida | `--color-diet` | 🥗 | Tipo de comida + hora + plantilla activa |
| Gym | `--color-gym` | 💪 | Nombre sesión + horario + "Opcional" si es sábado |
| Meditación | `--color-mental` | 🧘 | Duración + hora |
| Proyecto | `--color-projects` | 📁 | Nombre + % de avance |
| Sueño | `--color-sleep` | 🌙 | Horas dormidas la noche anterior |

### 3.3 Modal al hacer click en tarjeta

Cada tarjeta abre un modal centrado con dos estados internos:
- **Estado A — Detalle**: muestra toda la información del evento
- **Estado B — Log/Acción**: formulario para marcar completado o escribir notas

Ejemplo modal de **gym**:
```
┌─ 💪 Upper A — Espalda ──────────────────────────────────┐
│  Lunes · 12:30 PM – 2:00 PM                             │
├─────────────────────────────────────────────────────────┤
│  Warm-up            5 min                               │
│  ─────── FUERZA (65-70 min) ────────────────────────    │
│  Remo c/barra o máq  4 × 6-8                           │
│  Jalón lat (ancho)   3 × 8-10                          │
│  Press banca plana   3 × 8-10                          │
│  Remo máq/mancuerna  3 × 10-12                         │
│  Face pulls          3 × 12-15                         │
│  Curl barra Z/manc   3 × 10-12                         │
│  Ext. tríceps cuerda 2 × 12-15                         │
│  ─────── ESCALERA (15-20 min) ─────────────────────────│
│  Nivel 4 · FC 130-150 ppm · ⚠ MÁXIMO 160 ppm          │
│                                                         │
│  Notas:  ┌──────────────────────────────────────────┐  │
│          │                                          │  │
│          └──────────────────────────────────────────┘  │
│                   [✓ Marcar completado]                 │
└─────────────────────────────────────────────────────────┘
```

Ejemplo modal de **proyecto**:
```
┌─ 📁 CosmoTarot ────────────────────────────────────────┐
│  Activo · 78% completado                               │
│  ████████████████░░░░                                  │
│  Feature activa: Lectura de carta diaria               │
│  Última sesión: hace 2 días                            │
├────────────────────────────────────────────────────────┤
│  Log de hoy:                                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                  │  │
│  └──────────────────────────────────────────────────┘  │
│                        [Guardar sesión]                │
└────────────────────────────────────────────────────────┘
```

### 3.4 Daily Briefing de Cortana

Al abrir la app, Cortana genera un texto de 2-3 líneas en el header del Dashboard:

```
"Buenos días, Gibran. Tu anticoagulante está pendiente — tómalo antes de continuar.
Dormiste 7h 15min, bien. Hoy toca Upper A a las 12:30 PM.
CosmoTarot tiene una feature en progreso: no la dejes enfriar."
```

Si el medicamento no está tomado → **siempre es la primera línea del briefing**.

---

## 4. MÓDULO: DIETA (Tab 2)

### 4.1 Sub-vistas

```
[Hoy]  [Plantillas]  [Inventario]  [Subir PDF]
```

#### Sub-vista: Hoy

```
Al despertar   7:00 AM  → Agua con limón + probiótico        [ ]
Desayuno       8:00 AM  → Huevos revueltos + avena           [✓]
Colación      11:00 AM  → Manzana + almendras                [ ]
Comida         2:00 PM  → Pechuga + arroz integral + brócoli [ ]
Colación       5:00 PM  → Yogurt griego                      [ ]
Cena           8:00 PM  → Salmón + ensalada                  [ ]

Plantilla activa: B  |  Mañana: Plantilla C
```

#### Sub-vista: Plantillas

Grid de cards — una por PDF parseado, con label (A, B, C...), estado activo/inactivo, fecha de subida.

#### Sub-vista: Inventario

Lista categorizada con estados visuales:
- ✅ OK — sin alerta
- ⚠️ Por vencer (≤ 3 días) — amarillo
- 🔴 Vence hoy — rojo pulsante
- ❌ Agotado — gris con acción inline de agregar a lista de compras

#### Sub-vista: Subir PDF

Zona de drag & drop. Acepta hasta 3 PDFs simultáneos. Muestra barra de progreso por archivo mientras se parsea.

### 4.2 PDF Parser — flujo completo

```
1. Usuario suelta PDF en la UI
2. Frontend lee el archivo como ArrayBuffer
3. pdf.js extrae texto crudo del PDF
4. invoke('parse_diet_pdf', { raw_text: string })
5. Rust → ollama.rs → llama3.2:3b con prompt estructurado
6. Ollama responde JSON de comidas
7. Rust valida el JSON, lo inserta en SQLite
8. Frontend actualiza la lista de plantillas
```

**Prompt exacto a Ollama para parseo:**

```
Eres un extractor de datos nutricionales. Analiza el siguiente texto de un PDF
de plan alimenticio y responde ÚNICAMENTE con un objeto JSON válido.
Sin texto adicional. Sin markdown. Solo el JSON.

Formato requerido:
{
  "meals": [
    {
      "type": "Al despertar|Desayuno|Colación|Comida|Cena",
      "time_suggestion": "07:00",
      "dishes": [
        {
          "name": "nombre del platillo o preparación",
          "ingredients": [
            { "name": "ingrediente", "quantity": 100, "unit": "g" }
          ]
        }
      ]
    }
  ]
}

Texto del PDF:
{{RAW_TEXT}}
```

### 4.3 Esquema SQLite — Dieta

```sql
CREATE TABLE meal_templates (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  label       TEXT NOT NULL UNIQUE,
  name        TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT 1,
  source_file TEXT,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE meals (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id  INTEGER NOT NULL REFERENCES meal_templates(id) ON DELETE CASCADE,
  meal_type    TEXT NOT NULL,
  time_suggest TEXT,
  position     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE dishes (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_id  INTEGER NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  name     TEXT NOT NULL
);

CREATE TABLE dish_ingredients (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  dish_id   INTEGER NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  quantity  REAL,
  unit      TEXT
);

CREATE TABLE rotation_config (
  id             INTEGER PRIMARY KEY DEFAULT 1,
  template_order TEXT NOT NULL,         -- JSON: ["A","B","C"]
  start_date     DATE NOT NULL,
  rest_days      TEXT NOT NULL DEFAULT '[0]'
);

CREATE TABLE inventory (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  quantity     REAL,
  unit         TEXT,
  category     TEXT,
  purchased_at DATE,
  expires_at   DATE,
  is_depleted  BOOLEAN NOT NULL DEFAULT 0,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consumption_log (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  inventory_id INTEGER NOT NULL REFERENCES inventory(id),
  quantity     REAL,
  note         TEXT,
  logged_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 5. MÓDULO: PROYECTOS (Tab 3)

### 5.1 Layout principal

Lista de proyectos con card por proyecto mostrando nombre, barra de progreso, estado y feature activa.

### 5.2 Vista detalle — 4 sub-vistas

```
[📊 Gantt]  [📝 Logs]  [⚙ Features]  [🔄 Sync GitHub]
```

**Gantt**: Diagrama horizontal. Eje X = meses. Cada fila = una feature. `█` = completado, `░` = planificado/en progreso.

**Logs**: Lista cronológica inversa de sesiones, leída desde el archivo `.md` de la bóveda.

**Features**: Lista editable con estados `pending | in_progress | done`. El progreso del proyecto se calcula como:
```
progreso = (features 'done' / total features) × 100
```
El usuario puede sobreescribir el porcentaje manualmente.

**Sync GitHub**: Ejecuta `git log --oneline -20` en el directorio local del repo. Cortana analiza los commits y sugiere registrarlos como sesión.

### 5.3 Ciclo de vida de un proyecto

```
Activo ──→ Pausado ──→ Archivado
  ↑            │           │
  └────────────┘           │
  └────────────────────────┘  ← Reactivar siempre es posible
```

Al reactivar desde archivado, Cortana genera un resumen del estado anterior.

### 5.4 Formato `.md` en `~/BovedaCortana/Projects/`

```markdown
# CosmoTarot

**Estado:** Activo
**Progreso:** 78%
**Repositorio:** https://github.com/gibran/cosmo-tarot
**Inicio:** 2025-01-01

## Features

- [x] Auth + onboarding
- [x] Deck base (22 arcanos mayores)
- [x] Lectura de carta diaria
- [ ] Spreads (tiradas múltiples) — en progreso
- [ ] Integración con IA para interpretación

## Sesiones

### 2025-01-11
Implementé el flip de carta con animación CSS.
Pendiente: conectar endpoint de interpretación.
#animation #css #cards
```

**Tags disponibles:**
`#bugfix` `#feature` `#design` `#api` `#animation` `#refactor` `#setup` `#docs` `#test`

### 5.5 Esquema SQLite — Proyectos

```sql
CREATE TABLE projects (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'active',   -- 'active'|'paused'|'archived'
  progress         INTEGER NOT NULL DEFAULT 0,
  repo_url         TEXT,
  repo_local_path  TEXT,
  md_file_name     TEXT,
  started_at       DATE,
  archived_at      DATE,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_features (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',   -- 'pending'|'in_progress'|'done'
  start_date  DATE,
  end_date    DATE,
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE project_sessions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  notes       TEXT NOT NULL,
  tags        TEXT NOT NULL DEFAULT '[]',         -- JSON array
  logged_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 6. MÓDULO: HEALTH (Tab 4)

Tres secciones: **Mental**, **Sueño**, **Medicamentos**.

### 6.1 Mood Tracker

```
┌─ ¿Cómo estás hoy? ────────────────────────────────────┐
│  Energía  😴 ●───────────── 🔥   6 / 10              │
│  Estrés   😌 ──────────●─── 😤   7 / 10              │
│                                                        │
│  [💭 Introspección]     [💡 Ideas]                    │
│  ┌──────────────────────────────────────────────────┐ │
│  │  (campo de texto libre — max 500 chars)          │ │
│  └──────────────────────────────────────────────────┘ │
│                           [Guardar registro]           │
└────────────────────────────────────────────────────────┘
```

Los botones cambian el `note_type` guardado: `'reflection'` o `'idea'`.

**Reglas de coaching automático de Cortana:**

```
IF stress >= 7 AND energy <= 4:
  → Sugerir aligerar carga del día, mover tareas pesadas

IF energy >= 8 AND stress <= 3:
  → Sugerir atacar la feature más difícil del proyecto activo

IF sueño_anoche < 6h AND energy <= 5:
  → Sugerir escalera suave y no saltarse colaciones
```

**Historial**: Gráfica de líneas de los últimos 14 días (energía vs estrés).

### 6.2 Sleep Tracker

Input en formato 12h AM/PM. Cálculo automático de duración.

Umbrales:
- `< 6h` → badge rojo en Dashboard + voz de Cortana al abrir app
- `6h–7h` → badge amarillo
- `≥ 7h` → sin alerta

**Historial**: Gráfica de barras, 14 días. Línea de referencia en 7h.

### 6.3 Medicamentos

**CRÍTICO — Anticoagulante para trombosis (hasta julio 2026)**

- Notificación de voz a las 9:00 AM: `say -v Paulina "Gibran, es hora de tu anticoagulante. La salud es primero."`
- Badge pulsante rojo en Dashboard hasta que se marque como tomado
- Primera línea del Daily Briefing si está pendiente
- Los medicamentos son genéricos — agregar/editar/eliminar cualquiera

### 6.4 Esquema SQLite — Health

```sql
CREATE TABLE mood_logs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  energy    INTEGER NOT NULL CHECK(energy BETWEEN 1 AND 10),
  stress    INTEGER NOT NULL CHECK(stress BETWEEN 1 AND 10),
  note      TEXT,
  note_type TEXT NOT NULL DEFAULT 'reflection',
  logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sleep_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  bedtime     DATETIME NOT NULL,
  wake_time   DATETIME NOT NULL,
  duration_h  REAL GENERATED ALWAYS AS (
                (JULIANDAY(wake_time) - JULIANDAY(bedtime)) * 24
              ) STORED,
  logged_date DATE NOT NULL DEFAULT (date('now'))
);

CREATE TABLE medications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  schedule   TEXT NOT NULL,                  -- 'HH:MM' (24h internamente)
  frequency  TEXT NOT NULL DEFAULT 'daily',
  end_date   DATE,
  is_active  BOOLEAN NOT NULL DEFAULT 1,
  use_voice  BOOLEAN NOT NULL DEFAULT 1,
  notes      TEXT
);

CREATE TABLE medication_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  medication_id INTEGER NOT NULL REFERENCES medications(id),
  taken_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  was_taken     BOOLEAN NOT NULL DEFAULT 1
);
```

---

## 7. MÓDULO: GYM

### 7.1 Plan activo: UPPER-LOWER-PPL

- 90 min/sesión: 5 warm-up + 65-70 fuerza + 15-20 escalera
- Escalera: Nivel 4, FC objetivo 130-150 ppm, **MÁXIMO 160 ppm** (restricción post-trombosis — siempre visible en el modal)

| Día | Sesión | Hora | Obligatorio |
|---|---|---|---|
| Lunes | Upper A — Espalda | 12:30–2:00 PM | ✅ |
| Martes | Lower A — Cuad + Glutes | 12:30–2:00 PM | ✅ |
| Miércoles | Push — Pecho + Hombros | 12:30–2:00 PM | ✅ |
| Jueves | DESCANSO | — | — |
| Viernes | Lower B — Caderas + Glutes | 12:30–2:00 PM | ✅ |
| Sábado | Pull — Espalda + Brazos | flexible | ⚡ Opcional |
| Domingo | DESCANSO | — | — |

### 7.2 Ejercicios completos por sesión

**LUNES — Upper A**
| Ejercicio | Series | Reps |
|---|---|---|
| Remo con barra o máquina | 4 | 6-8 |
| Jalón lat (agarre ancho) | 3 | 8-10 |
| Press banca plana | 3 | 8-10 |
| Remo máquina o mancuerna | 3 | 10-12 |
| Face pulls | 3 | 12-15 |
| Curl barra Z o mancuerna | 3 | 10-12 |
| Extensión tríceps cuerda | 2 | 12-15 |

**MARTES — Lower A**
| Ejercicio | Series | Reps |
|---|---|---|
| Sentadilla (barra/hack/smith) | 4 | 6-8 |
| Leg press | 3 | 8-10 |
| Extensión de pierna | 3 | 10-12 |
| Curl de pierna acostado | 3 | 10-12 |
| Prensa glutes o hip thrust | 3 | 10-12 |
| Elevación de pantorrilla | 3 | 12-15 |
| Ab wheel o cable crunch | 2 | 12-15 |

**MIÉRCOLES — Push**
| Ejercicio | Series | Reps |
|---|---|---|
| Press inclinado (barra/manc) | 4 | 6-8 |
| Aperturas pecho (máq/cables) | 3 | 10-12 |
| Press militar o máq hombro | 3 | 8-10 |
| Lateral raise (manc/máquina) | 3 | 12-15 |
| Tríceps dips (asistido si req.) | 3 | 8-12 |
| Tríceps push down | 2 | 12-15 |
| Plate raises (frontal) | 2 | 12-15 |

**VIERNES — Lower B**
| Ejercicio | Series | Reps |
|---|---|---|
| Peso muerto convencional/sumo | 4 | 5-6 |
| Hip thrust con barra | 3 | 8-10 |
| Leg curl acostado | 3 | 10-12 |
| Prensa horizontal (hack) | 3 | 8-10 |
| Abducción cadera (máquina) | 3 | 12-15 |
| Elevación pantorrilla de pie | 3 | 12-15 |
| Pallof press / cable anti-rot. | 2 | 12-15 |

**SÁBADO — Pull (Opcional)**
| Ejercicio | Series | Reps |
|---|---|---|
| Peso muerto o remo Pendlay | 4 | 5-6 |
| Dominadas o jalón (ag. cerrado) | 3 | 8-10 |
| Remo máquina (distinto al lunes) | 3 | 10-12 |
| Curl barra o EZ | 3 | 8-10 |
| Curl martillo (mancuerna) | 3 | 10-12 |
| Face pulls | 2 | 12-15 |
| Curl concentrado o cable curl | 2 | 12-15 |

### 7.3 Planes intercambiables

La rutina actual es el **Plan 1**. El usuario puede crear nuevos planes en el futuro y cambiar entre ellos via Cortana (`"Cambia al Plan 2"`) o desde la UI. Solo un plan puede estar activo. Los planes inactivos se conservan.

### 7.4 Esquema SQLite — Gym

```sql
CREATE TABLE gym_plans (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT 0,
  notes      TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE gym_sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id      INTEGER NOT NULL REFERENCES gym_plans(id) ON DELETE CASCADE,
  day_of_week  INTEGER NOT NULL,        -- 0=Dom, 1=Lun, 6=Sáb
  session_name TEXT NOT NULL,
  session_type TEXT NOT NULL,           -- 'upper'|'lower'|'push'|'pull'|'rest'
  start_time   TEXT,
  end_time     TEXT,
  is_optional  BOOLEAN NOT NULL DEFAULT 0,
  cardio_note  TEXT                     -- 'Escalera Nivel 4, FC 130-150, máx 160'
);

CREATE TABLE exercises (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES gym_sessions(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  sets       INTEGER,
  reps       TEXT,
  position   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE gym_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id  INTEGER NOT NULL REFERENCES gym_sessions(id),
  plan_id     INTEGER NOT NULL REFERENCES gym_plans(id),
  completed   BOOLEAN NOT NULL DEFAULT 1,
  notes       TEXT,
  logged_date DATE NOT NULL DEFAULT (date('now'))
);
```

---

## 8. CORTANA — CAPA DE INTELIGENCIA

### 8.1 Flujo de una conversación

```
Usuario escribe → useCortana.ts hook
              → invoke('cortana_chat', { message, context })
              → Rust construye prompt con contexto dinámico del día
              → ollama.rs → POST localhost:11434/api/chat (streaming)
              → Respuesta llega token a token → se renderiza en el panel
              → Rust parsea si hay bloque JSON de acción al final
              → Si hay acción → Tauri command correspondiente → SQLite / vault
              → Frontend actualiza el store afectado
```

### 8.2 System Prompt (inyectado en cada request)

```
Eres Cortana, la secretaria ejecutiva y coach personal de Gibran.
Eres femenina, directa, alentadora e inteligente. Siempre respondes en español.
Tu objetivo principal es ayudar a Gibran a mantener equilibrio entre
sus proyectos, su salud y su bienestar mientras busca trabajo como desarrollador.

=== CONTEXTO DE HOY ({{ fecha_actual }}) ===
Proyectos activos:
{{ lista_proyectos }}

Dieta:
- Plantilla de hoy: {{ plantilla_activa }}
- Ingredientes por vencer hoy: {{ ingredientes_criticos }}

Salud:
- Anticoagulante tomado hoy: {{ med_tomado }}
- Sueño anoche: {{ horas_sueno }}h
- Mood de hoy: Energía {{ energia }}/10, Estrés {{ estres }}/10
- FC máxima gym: 160 ppm (post-trombosis — nunca superar)

=== INSTRUCCIONES ===
1. Responde SIEMPRE en español.
2. Sé concisa: máximo 3-4 oraciones salvo resumen explícito.
3. Si el anticoagulante no está tomado, menciónalo al inicio.
4. Si detectas una intención de acción, incluye al final:
   <<<ACTION>>>{"action": "nombre_accion", "params": {...}}<<<END>>>
5. Tono de coach ejecutiva: firme pero empática.
6. Horarios siempre en formato 12h AM/PM.
7. Nunca sugieras sobrepasar FC 160 ppm en gym.
```

### 8.3 Acciones ejecutables

| Intención | Acción | Command Tauri |
|---|---|---|
| "Me acabé el X" | `deplete_ingredient` | `update_inventory` |
| "Compré Xkg de Y" | `add_inventory` | `add_inventory` |
| "Trabajé en X" | `log_session` | `create_project_session` |
| "Marca X feature como lista" | `complete_feature` | `update_project_feature` |
| "Ya tomé mi medicina" | `log_medication` | `log_medication_taken` |
| "Cambia mi gym de mañana a viernes" | `reschedule_gym` | `update_gym_day` |
| "Cambia al Plan 2 de gym" | `switch_gym_plan` | `activate_gym_plan` |
| "Pausa el proyecto X" | `pause_project` | `update_project_status` |

### 8.4 Voz de Cortana

```rust
// src-tauri/src/utils/voice.rs
use std::process::Command;

pub fn speak(text: &str) {
    Command::new("say")
        .args(["-v", "Paulina", text])
        .spawn()
        .ok(); // Fire and forget
}
```

Casos de uso de voz (solo alertas críticas, no respuestas de chat):
1. Medicamento diario (hora configurable, default 9:00 AM)
2. Sueño `< 6h` al abrir app: `"Dormiste poco. Cuídate hoy."`
3. Sin actividad registrada en 3+ horas en día laboral: `"Gibran, ¿sigues ahí? No olvides tu sesión."`

---

## 9. CONEXIÓN CON BOVEDACORTANA

### 9.1 Operaciones de Cortana sobre la bóveda

| Operación | Path | Cuándo |
|---|---|---|
| Leer proyecto | `~/BovedaCortana/Projects/[nombre].md` | Al abrir detalle o hacer sync |
| Escribir log de sesión | `~/BovedaCortana/Projects/[nombre].md` | Al guardar sesión de trabajo |
| Crear archivo de proyecto | `~/BovedaCortana/Projects/[nombre].md` | Al crear nuevo proyecto |
| Escribir entrada de journal | `~/BovedaCortana/Journal/YYYY-MM-DD.md` | Al guardar mood/ideas |
| Leer journal | `~/BovedaCortana/Journal/YYYY-MM-DD.md` | Si Cortana necesita contexto histórico |

### 9.2 Implementación Rust (`vault.rs`)

```rust
use std::path::PathBuf;
use std::fs;
use std::io::Write;

pub struct Vault {
    pub root: PathBuf,  // ~/BovedaCortana/
}

impl Vault {
    pub fn project_path(&self, name: &str) -> PathBuf {
        self.root.join("Projects").join(format!("{}.md", name))
    }

    pub fn journal_path(&self, date: &str) -> PathBuf {
        self.root.join("Journal").join(format!("{}.md", date))
    }

    pub fn append_session(&self, project: &str, date: &str, notes: &str, tags: &[String]) -> anyhow::Result<()> {
        let path = self.project_path(project);
        let tag_line = tags.iter().map(|t| format!("#{}", t)).collect::<Vec<_>>().join(" ");
        let entry = format!("\n### {}\n{}\n{}\n", date, notes, tag_line);
        let mut file = fs::OpenOptions::new().append(true).open(&path)?;
        file.write_all(entry.as_bytes())?;
        Ok(())
    }
}
```

---

## 10. RECORDATORIOS

Sistema genérico. Hoy se usa principalmente para medicamentos. Diseñado para escalar.

```sql
CREATE TABLE reminders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT,
  remind_at   TEXT NOT NULL,            -- 'HH:MM'
  frequency   TEXT NOT NULL DEFAULT 'daily',
  end_date    DATE,
  is_active   BOOLEAN NOT NULL DEFAULT 1,
  use_voice   BOOLEAN NOT NULL DEFAULT 0,
  voice_text  TEXT,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reminder_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  reminder_id  INTEGER NOT NULL REFERENCES reminders(id),
  dismissed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  was_done     BOOLEAN NOT NULL DEFAULT 1
);
```

Daemon de background en Tokio que checa cada 60 segundos si hay recordatorios pendientes y dispara voz o notificación visual según la configuración.

---

## 11. INICIALIZACIÓN

### 11.1 Primer inicio

1. Detectar `~/BovedaCortana/` — si no existe, crearla con subcarpetas `Projects/`, `Diet/`, `Journal/`
2. Crear `~/Library/Application Support/CortanaOS/cortana.db`
3. Ejecutar `schema.sql`
4. **Seed automático:**
   - Medicamento: Anticoagulante · 09:00 · diario · end_date: 2026-07-31 · use_voice: true
   - Plan gym: Plan 1 — UPPER-LOWER-PPL con todos los ejercicios
   - Plan 1 como activo
5. Pantalla de bienvenida mínima. Sin onboarding largo.

### 11.2 Cada apertura

1. Verificar medicamentos pendientes del día → badge si aplica
2. Leer último sleep_log → alerta si `< 6h`
3. Verificar ingredientes que vencen hoy
4. Generar Daily Briefing con contexto anterior
5. Verificar recordatorios activos para las próximas 2 horas

---

## 12. DECISIONES CERRADAS

| Decisión | Elección |
|---|---|
| Framework desktop | Tauri 2.x |
| Base de datos | SQLite local via tauri-plugin-sql |
| Logs narrativos | `.md` en `~/BovedaCortana/` |
| Modelo de IA | llama3.2:3b via Ollama |
| PDF parsing | pdf.js + llama |
| Voz | macOS `say -v Paulina` |
| Dark mode | Siempre activo |
| Formato de hora en UI | 12h AM/PM |
| Vistas de calendario | Día / Semana / Mes |
| Planes de gym | Intercambiables via Cortana |
| Job tracker | **FUERA del scope v1.0** |
| Google Calendar | **FUERA del scope v1.0** |

---

## 13. ROADMAP MVP

### Fase 1 — Infraestructura (Semana 1)
- [ ] Setup Tauri 2.x + React 18 + Vite + Zustand + TypeScript estricto
- [ ] Schema SQL completo + seed de datos
- [ ] Daemon de recordatorios background
- [ ] Notificación de voz: anticoagulante 9:00 AM
- [ ] Layout base: TopNav + tabs + FAB placeholder

### Fase 2 — Dashboard + Calendario (Semana 1-2)
- [ ] Selector Día / Semana / Mes
- [ ] Renderizado de tarjetas por tipo con colores de módulo
- [ ] Modales de detalle por tipo
- [ ] Daily Briefing de Cortana
- [ ] Formato AM/PM en todas las horas

### Fase 3 — Dieta (Semana 2-3)
- [ ] PDF parser (pdf.js + llama)
- [ ] CRUD de plantillas A, B, C...
- [ ] Rotación automática
- [ ] Inventario con estados y alertas
- [ ] Sub-vistas completas

### Fase 4 — Proyectos (Semana 3-4)
- [ ] CRUD + ciclo de vida de proyectos
- [ ] Features con progreso calculado
- [ ] Gantt básico
- [ ] Escritura de logs en BovedaCortana
- [ ] Sync GitHub local

### Fase 5 — Cortana IA (Semana 4-5)
- [ ] Cliente Ollama con streaming
- [ ] System prompt con contexto dinámico
- [ ] Parser de acciones JSON
- [ ] Panel lateral + FAB funcional
- [ ] Todos los commands de acción conectados

### Fase 6 — Health + Gym + Polish (Semana 5-6)
- [ ] Mood tracker + gráfica 14 días
- [ ] Sleep tracker + gráfica 14 días
- [ ] Gym: sesiones, ejercicios, logs, swap de plan
- [ ] Animaciones y micro-interacciones
- [ ] Ajuste final de colorimetría

---

*Spec v1.1 — Listo para handoff a Claude Code.*
*Todas las decisiones de arquitectura están cerradas. Implementar en el orden del roadmap.*

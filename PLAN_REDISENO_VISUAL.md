# Plan de Rediseño Visual — OCEM Hub Central

> Documento de planificación. No describe cambios aplicados aún.
> Dirección: **“Data-lab técnico”**, tema oscuro protagonista y claro equivalente,
> conservando el rojo institucional OCEM como acento.

---

## 1. Diagnóstico (estado actual)

**Producto:** directorio público del Observatorio Cubano de Energía y Minas (OCEM).

**Secciones públicas dentro del alcance:**

- Inicio (`/`)
- Quiénes Somos (`/about`)
- Roles (`/roles`)
- Contacto (`/contact`)
- Chrome compartido: `Navbar`, `Footer`, `Logo`

**Fuera de alcance:** `/modules`, `/users`, `/panel`, `/login`, `/auth/recover`,
`/solicitud-inv-e` y cualquier ruta protegida.

**Sistema actual**

- Tokens en `src/app/globals.css` (Tailwind v4 + shadcn/ui).
- Tipografías: `Public Sans` (cuerpo), `Geist` (display), `Geist Mono` (código).
- Rojo OCEM en `--primary` claro (`oklch(0.55 0.22 25.72)`).
- Problema: en modo oscuro `--primary` es casi blanco, y el rojo aparece disperso
  como `destructive`, `chart-1` y `primary` según el componente.
- Inconsistencias visuales: botones a mano (`bg-neutral-800`), CTAs con `chart-1`,
  hero con foto full-bleed, sombras pesadas y un gradiente marrón ajeno
  (`via-[#500e16]` en `TeamGrid`).
- Existe `DESIGN_SYSTEM.md` pero **no existen `PRODUCT.md` ni `DESIGN.md`**.

**Oportunidad:** unificar el lenguaje en un estilo “data-lab”: grafito, rejilla
técnica, hairlines, etiquetas monoespaciadas y rojo como señal; moderno y
tecnológico sin perder el carácter institucional.

---

## 2. Dirección visual

**“Data-lab técnico”**, con tema oscuro protagonista y un claro equivalente.

- **Mundo:** centro de control / sala de datos de un organismo científico-técnico.
  Precisión editorial + instrumentación.
- **Color:** neutros grafito con tinte cálido; **un solo rojo de señal** para
  acción, estado y foco; ámbar solo para advertencia; cian/teal **exclusivo de
  datos y gráficas** (no decorativo).
- **Tipografía:** `Geist` para titulares (tracking cerrado), `Public Sans` para
  cuerpo y `Geist Mono` para códigos, índices, estados y etiquetas.
- **Materiales:** rejilla sutil de fondo, bordes de 1 px, esquinas contenidas
  (6–10 px), sombras casi inexistentes, brillo rojo solo en foco/activo,
  separadores hairline, numeración de sección (`01`, `02`…).
- **Movimiento:** una entrada orquestada por página (stagger fade/translate),
  pulso lento del estado del sistema y una línea roja que se dibuja al hover.
  Todo respeta `prefers-reduced-motion`.
- **Anti-referencia:** foto hero genérica a pantalla completa, tarjetas con
  sombra difusa, degradados marrones, botones con radios grandes y colores
  “de rebote”.

---

## 3. Cambios del sistema de diseño

### `src/app/globals.css`

- Definir `--primary` = rojo OCEM **en ambos temas** (hoy en oscuro es blanco);
  `--primary-foreground` blanco.
- Añadir superficies: `--surface-1`, `--surface-2`, `--surface-3`,
  `--grid-line`, `--signal`, `--signal-soft` y `--data` (cian) reservado a
  visualización.
- Recalibrar el neutro oscuro (grafito, no negro puro) y el claro (marfil frío,
  no blanco puro).
- Utilidades nuevas: `.grid-surface`, `.hairline`, `.mono-label`,
  `.section-index`, `.glow-signal`, `.text-balance`.
- Alinear `rounded` a la escala contenida y retirar sombras fuertes del uso público.

### `src/lib/design-tokens.ts`

- Reflejar los tokens nuevos (surface, signal, data) sin romper los nombres actuales.

### Primitivas `src/components/ui/`

- `button` (variantes `signal`, `outline`, `ghost`), `badge`, `card`, `input`,
  `select`, `textarea`: bordes hairline, foco rojo y etiquetas mono.
- Mantener API/CVA actual para no romper el panel.

---

## 4. Rediseño sección por sección

### Chrome compartido

- **`Navbar.tsx`**: barra fija translúcida sobre grafito, borde inferior
  hairline, indicador activo rojo y CTA sólido rojo; menú móvil a pantalla
  completa con rejilla. Se conservan sesión, roles y logout tal cual.
- **`Footer.tsx`**: fondo grafito, encabezados mono en mayúsculas, acentos rojos,
  línea de estado inferior y estructura de 4 columnas más nítida.
- **`Logo.tsx`**: mantener `building.png`; contenedor con marco hairline y
  wordmark textual “OCEM · Hub Central” (si se aprueba).

### Inicio (`src/features/home/components/`)

- **`Hero.tsx`**: sustituir la foto full-bleed por composición “command center”:
  rejilla, overline mono `HUB CENTRAL DE DATOS`, titular `Geist` grande con
  “ENERGÍA Y MINAS” en rojo, buscador con etiqueta mono y panel lateral de
  estado del SEN (datos sintéticos etiquetados). `wind_farm.png` pasa a
  tratamiento duotono de fondo o se retira.
- **`CriticalAlert.tsx`**: convertirlo en **barra de estado del sistema**
  (punto pulsante, mono, tono ámbar/rojo contenido) en lugar de banner genérico.
- **`ModuleGrid.tsx`**: tarjetas con índice (`01–08`), borde hairline, icono en
  cuadro, hover con línea roja; el módulo urgente se distingue por borde
  izquierdo rojo, no por fondo rosado.
- **`AboutSection.tsx`**: split con `map.png` en marco técnico más fila de cifras
  mono; botones con el nuevo sistema (se conserva el copy).
- **`ContactSection.tsx`**: formulario sobre superficie oscura, labels mono y
  foco rojo; panel de contacto con separadores hairline.

### Quiénes Somos (`src/app/about/`)

- **`Hero.tsx`**: “dossier institucional” — overline, titular, línea meta y datos;
  `unnamed.png` con overlay grafito/rejilla.
- **`MissionVision.tsx`**: bloque partido con el rojo como campo (no solo borde);
  tarjetas Misión/Visión en superficie.
- **`TeamGrid.tsx`**: retirar el gradiente marrón; tarjetas grafito + rojo,
  retrato/ícono consistente y hover sobrio.
- **`RolesTeaser.tsx` / `LoginBanner.tsx`**: alinear tipografía, botones y radios
  al sistema.

### Roles (`src/features/roles/components/`)

- La página ya tiene buena estructura editorial-técnica; **no se rehace**, se
  alinea: hero oscuro con tokens nuevos, chips mono, matriz de capacidades más
  legible y acentos rojos coherentes. `WorkflowSection` y `AccessNote` conservan
  su contenido.

### Contacto (`src/app/contact/page.tsx`)

- Cabecera con overline mono y jerarquía nueva; reutiliza el `ContactSection`
  rediseñado.

---

## 5. Fases de implementación

1. **Documentación y contrato (impeccable):** crear `PRODUCT.md` con la verdad de
   producto confirmada; registrar la dirección elegida como _direction contract_
   en un surface brief; antes de escribir código, ejecutar `concept-seed` o
   documentar el pin del usuario. `DESIGN.md` se escribe **al final**, desde el
   sistema construido.
2. **Tokens y primitivas:** `globals.css`, `design-tokens.ts`, `components/ui/*`.
3. **Chrome:** `Navbar`, `Footer`, `Logo`.
4. **Inicio:** `Hero`, `CriticalAlert`, `ModuleGrid`, `AboutSection`,
   `ContactSection`.
5. **About:** `Hero`, `MissionVision`, `TeamGrid`, `RolesTeaser`, `LoginBanner`.
6. **Roles y Contacto:** alineación de tokens y pulido.
7. **Verificación:** arrancar dev server, capturar `first-viewport` desktop/móvil,
   `detect --json`, corregir en un lote y ejecutar la _finish review_ y la
   documentación.

### Archivos a tocar

```
src/app/globals.css
src/lib/design-tokens.ts
src/components/ui/{button,badge,card,input,select,textarea}.tsx
src/components/layouts/{Navbar,Footer,Logo}.tsx
src/features/home/components/{Hero,CriticalAlert,ModuleGrid,AboutSection,ContactSection}.tsx
src/app/about/{Hero,MissionVision,TeamGrid,RolesTeaser,LoginBanner}.tsx
src/app/contact/page.tsx
src/features/roles/components/*            (solo alineación)
```

### Archivos nuevos

```
PRODUCT.md
DESIGN.md
.impeccable/surfaces/*                     (surface briefs / direction contract)
```

### No se toca

Lógica de auth/sesión, rutas del panel, API, formularios funcionales ni copy
factual (los datos institucionales se conservan).

---

## 6. Calidad y accesibilidad

- Contraste WCAG AA en ambos temas (rojo sobre grafito y rojo como texto sobre
  claro, verificados).
- Foco visible, navegación por teclado, `prefers-reduced-motion`, semántica intacta.
- Responsive real en 360 / 768 / 1280 px; el menú móvil y las tablas de Roles
  siguen funcionando.
- Rendimiento: sin librerías nuevas; animaciones acotadas y contenido visible por
  defecto.

---

## 7. Decisiones abiertas

1. **Logo:** ¿mantener `building.png` con marco técnico o encargar un wordmark
   OCEM? (placeholder tipográfico propuesto).
2. **Imágenes:** ¿conservar `wind_farm.png`, `map.png` y `unnamed.png` con
   tratamiento duotono, o retirarlas para una portada 100 % CSS/SVG?
3. **Persistencia de tema:** ¿añadir selector claro/oscuro visible en el navbar,
   o dejar el oscuro como tema por defecto del sistema?

**Recomendación:** mantener logo e imágenes con tratamiento, y añadir selector de
tema en el navbar.

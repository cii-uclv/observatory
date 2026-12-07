# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Investigadores y técnicos del sector energético y minero cubano: especialistas que
consultan datos, boletines, estadísticas y documentos del Observatorio Cubano de
Energía y Minas (OCEM). El sitio público es su entrada de referencia; los módulos
protegidos concentran el trabajo de detalle. Confirmado por el usuario (diciembre 2026).

## Product Purpose

Hub Central OCEM es el punto de acceso digital del Observatorio Cubano de Energía y
Minas: reúne información pública institucional y los módulos sectoriales de datos
(geoportal, estadísticas, boletines, buscador inteligente, gestión con IA) en una sola
plataforma. Existe para que el sector y el público encuentren información energética y
minera oficial, y para que el personal autorizado opere los módulos según su rol.

## Positioning

Concentra datos y módulos sectoriales que hoy estarían dispersos: no es solo un
directorio institucional, sino la puerta única a los módulos de datos del Observatorio,
con acceso gobernado por roles. Confirmado por el usuario (diciembre 2026).

## Operating Context

- Consulta pública de secciones institucionales: Inicio, Quiénes Somos, Roles, Contacto.
- Acceso a módulos internos mediante sesión y roles (`src/features/auth`, `src/app/(auth)`).
- Directorio de usuarios y panel administrativo para personal autorizado.
- Contenido en español; el sitio se usa en escritorio y móvil dentro de Cuba.
- Órgano rector del sector: Ministerio de Energía y Minas (MINEM) en La Habana.

## Capabilities and Constraints

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, CVA.
- Rutas públicas: `/`, `/about`, `/roles`, `/contact`; protegidas: `/modules`, `/users`,
  `/panel`, `/login`, `/auth/recover`, `/solicitud-inv-e`.
- Tokens en `src/app/globals.css`; primitivas en `src/components/ui/`.
- El rediseño visual no toca lógica de auth/sesión, rutas del panel, API, formularios
  funcionales ni copy factual (PLAN_REDISENO_VISUAL.md).
- Sin librerías nuevas para el rediseño; animaciones acotadas y contenido visible por
  defecto.

## Brand Commitments

- Rojo institucional OCEM como acento (confirmado por el usuario).
- Logo existente `building.png` (confirmado por el usuario).
- Voz institucional en español; datos institucionales conservados tal cual.

## Evidence on Hand

- Documentación real: `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `ACCESSIBILITY.md`,
  `CONTRIBUTING.md`, `AI_GUIDE.md`, `CODE_QUALITY.md`.
- Implementación visual existente en `src/` (fuente de verdad actual del diseño).
- Plan de rediseño aprobado: `PLAN_REDISENO_VISUAL.md`.
- No existen testimonios, clientes, métricas de negocio ni precios; no inventarlos.

## Product Principles

1. La información oficial se encuentra rápido: jerarquía clara y navegación predecible.
2. Los datos mandan: la interfaz es instrumento, no decoración.
3. Un solo lenguaje visual entre lo público y los módulos protegidos.
4. Accesible y legible en ambos temas, en escritorio y móvil.
5. La identidad institucional OCEM permanece reconocible en cada cambio.

## Accessibility & Inclusion

Estándar del proyecto: WCAG 2.1 AA (documentado en `ACCESSIBILITY.md` y
`DESIGN_SYSTEM.md`): contraste AA, foco visible, navegación por teclado y
`prefers-reduced-motion`.

# Plan de ajustes frontend: RBAC, permisos y perfil propio

## Alcance y decisiones

- El trabajo se realiza únicamente en `observatory/` contra endpoints existentes del backend. No se modifican contratos, vistas ni permisos del backend.
- **No se incluye la baja de la cuenta propia.** Ningún flujo de la UI llamará a `DELETE /api/users/{id}/`.
- Los campos opcionales del backend (`phone`, `birth_date`, `address`) estarán disponibles tanto en el registro como en la edición del perfil. En el registro estarán marcados explícitamente como opcionales.
- **Se elimina por completo el selector de rol del workspace.** La UI deja de elegir un rol activo local y calcula la navegación y las rutas permitidas a partir de la unión de todos los roles activos devueltos por `/auth/me/`. El backend sigue siendo la única autoridad de autorización.
- Quedan fuera de este plan Persona, proyectos, publicaciones y cualquier módulo sin API activa en el backend.

## Problemas que se corrigen

1. El selector de rol era solo estado local: no enviaba el rol al backend y podía ocultar accesos que el backend sí concedía al usuario por otro rol activo.
2. Los códigos de rol estaban duplicados entre `features/auth`, `features/workspace` y la página informativa de roles, con etiquetas faltantes (`DIR-E`, `COM-C`) y códigos antiguos (`DIR-01`, `COM-01`).
3. Los roles válidos no incluidos en la lista estática se descartaban.
4. El panel de permisos cargaba solo los primeros 100 permisos, pero guardaba una sincronización exacta que podía revocar los permisos no cargados.
5. El backend permite al propietario editar su cuenta y acepta campos opcionales en el registro, pero el frontend no ofrecía esos flujos.
6. El tipo de respuesta de login/refresh declaraba tokens que el frontend no debe leer ni almacenar.

## Fase 1 — Catálogo común de roles y eliminación del selector

### 1.1 Fuente canónica de roles

Crear `src/lib/roles.ts` como fuente compartida, fuera de los features para respetar su aislamiento.

Incluir:

- Códigos canónicos actuales: `ADM-S`, `DIR-E`, `ANA-S`, `GES-I`, `ESP-T`, `COM-C`, `INV-E`, `USR-P`.
- Etiquetas actuales y descripción opcional si se necesita en la UI.
- Alias históricos de normalización: `DIR-01 -> DIR-E`, `COM-01 -> COM-C`, `ADMIN -> ADM-S`.
- Helpers:
  - `normalizeRoleCode(code)`: aplica alias y conserva códigos válidos con formato `^[A-Z]{3}-[A-Z]$`, aunque no estén en el catálogo conocido.
  - `normalizeRoleCodes(codes)`: deduplica en orden, descartando valores inválidos.
  - `getRoleLabel(code)`: devuelve la etiqueta conocida o el propio código como respaldo.
  - `hasAnyRole`, `hasAdminRole`.

Reglas:

- Los roles personalizados válidos se conservan para mostrarlos como badges y como roles del usuario; no obtienen permisos administrativos de la UI salvo que correspondan a un rol administrador reconocido.
- Los alias históricos siguen aceptándose para sesiones o datos antiguos, pero la UI y el catálogo informativo usan los códigos canónicos.

### 1.2 Sustituir referencias duplicadas

- Reutilizar `src/lib/roles.ts` en:
  - `src/features/auth/const/roles.ts` (o eliminarlo y actualizar sus exports).
  - `src/features/workspace/const/roles.ts` y `RoleBadge.tsx`.
  - `src/components/layouts/Navbar.tsx`.
  - `src/features/auth/components/ProfileCard.tsx`.
  - `src/features/roles/const/system-roles.ts`, `capability-matrix.ts` y `WorkflowSection.tsx`.
- Actualizar el catálogo informativo de roles y la matriz de capacidades de `DIR-01`/`COM-01` a `DIR-E`/`COM-C`.
- Mantener los alias únicamente en la capa de normalización, no como códigos visibles del catálogo.

### 1.3 Eliminar el rol seleccionado localmente

Eliminar:

- `src/features/workspace/hooks/useEffectiveRole.tsx`.
- `src/features/workspace/lib/effective-role.ts` y sus exports.
- El `Select` de rol y los handlers asociados en `WorkspaceTopbar.tsx`.
- El estado local de rol escogido en `panel-shell.tsx`.
- El aviso `RoleChangeNotice` y el parámetro `?aviso=rol` en `WorkspaceShell.tsx`.

Sustituir por un contexto o propuesta equivalente de solo lectura con los roles normalizados de la sesión, por ejemplo `WorkspaceRolesProvider`:

```ts
interface WorkspaceRolesValue {
	roles: string[];
}
```

Reglas de presentación y navegación:

- `getNavigationForRoles(roles)` muestra un ítem si **cualquiera** de los roles del usuario satisface los roles requeridos por el ítem.
- `isRouteAllowed(pathname, roles)` devuelve `true` si la ruta no tiene regla o si algún rol del usuario está permitido.
- `/panel` siempre está disponible para una sesión autenticada.
- Las rutas de administración siguen requiriendo `ADM-S`/`ADMIN` normalizado; los roles personalizados no acceden a ellas.
- En cabeceras y menú de cuenta se muestran todos los roles del usuario (o un resumen de badges), nunca un singular “rol activo”.
- `primaryRole` puede seguir utilizándose solo para destacar un badge en el perfil; no decide accesos ni navegación.
- La página `/panel` muestra los accesos administrativos si `hasAdminRole(session.roles)` es verdadero, independientemente de cuál sea el rol primario.

## Fase 2 — Catálogo completo de permisos

### 2.1 Servicio y hook

- Añadir `listAllPermisos()` en `src/features/roles/service/roles.ts`.
  - Solicitar `/roles/permisos/` con `raw: true`, `page_size=100` y páginas sucesivas hasta completar `total_pages`.
  - Evitar bucles si la respuesta no avanza o llega una página vacía antes de lo esperado.
  - Fallar de forma explícita si cualquier página devuelve error.
- Añadir `useAllPermisos()` en `src/features/roles/hooks/useRoles.ts`.
  - Query key estable `["permisos", "all"]`.
  - Reutilizar la invalidación existente por prefijo `["permisos"]` después de crear, actualizar o borrar permisos.
  - Exponer `permisos`, `isLoading`, `isError`, `error` y reintento.

### 2.2 Panel de permisos del rol

Actualizar `RolePermissionsPanel.tsx`:

- Consumir el catálogo completo, nunca una sola página.
- Deshabilitar “Guardar permisos” mientras el catálogo esté cargando o haya fallado.
- Permitir guardar un catálogo vacío solo cuando la carga completa haya terminado correctamente y el usuario haya confirmado una selección vacía.
- Mantener el borrador por rol; recordar que el componente ya se monta con `key={roleId}`.
- Mostrar estados de carga, error con reintento y feedback de éxito/error.
- Evitar que una carga parcial dispare una sincronización destructiva.

## Fase 3 — Validación compartida y campos opcionales del registro

### 3.1 Validaciones reutilizables

Crear `src/lib/validation/user.ts` con esquemas y reglas comunes alineadas al backend:

- `username`: requerido, trim, mínimo 3 y máximo 50.
- `email`: requerido, trim, minúsculas, formato válido, máximo 254.
- `first_name` y `last_name`: requeridos, trim, longitudes del backend.
- `phone`: opcional, regex del backend (`^\+?[0-9\s\-()]{7,20}$`).
- `birth_date`: opcional, `YYYY-MM-DD`, no futura.
- `address`: opcional, máximo razonable de UI.
- `password`: mínimo 8, máximo 128.

Reutilizar estas piezas en:

- `src/features/admin-users/schemas.ts`, sin cambiar el comportamiento del módulo admin.
- `src/features/auth/schemas/auth.ts` para registro y edición de perfil.

### 3.2 Registro

- Añadir `phone`, `birth_date` y `address` como campos opcionales en `registerUserSchema` y `DEFAULT_REGISTER_VALUES`.
- En `RegisterForm.tsx`, añadir una sección o bloque de datos opcionales con etiquetas explícitas “(opcional)”.
- Usar `<input type="date">` con `max` igual a la fecha actual para `birth_date`.
- Al construir el payload de registro:
  - Omitir `phone`, `birth_date` y `address` si están vacíos.
  - No enviar `birth_date: ""`; el `DateField` del backend no lo acepta como fecha opcional.
  - Seguir sin enviar `confirmPassword`.
- Mantener el flujo actual de registro e inicio de sesión automático.

## Fase 4 — Edición del perfil propio

### 4.1 Servicio y hook

Dentro de `features/auth` (el perfil es parte de la sesión autenticada):

- Añadir un servicio para `PATCH /api/users/{user_id}/` usando `API_ENDPOINTS.USERS` y `defaultClient`.
- Añadir un hook de mutación que reciba los valores del formulario y el `user_id` de la sesión.
- El payload solo puede contener campos editables:
  - `username`, `email`, `first_name`, `last_name`, `phone`, `birth_date`, `address`.
  - `password` solo desde el formulario de contraseña.
- Nunca enviar `is_active`, `is_staff`, `is_superuser`, fechas de sistema ni identificadores.

Reglas de limpieza:

- En edición, un teléfono, fecha de nacimiento o dirección vacío se envía como `null` para borrar el valor existente; nunca como cadena vacía en `birth_date`.
- Un cambio de contraseña vacío no se envía.

### 4.2 UI en la página de perfil

Mantener la ruta actual `/[username]` y ampliar `ProfileCard` o extraer componentes dentro de `features/auth`:

- Botón “Editar perfil” visible solo para el propietario de la sesión.
- Formulario en modo edición con los datos personales y de contacto, usando React Hook Form + Zod.
- Los campos opcionales se muestran como opcionales también aquí.
- Sección separada “Cambiar contraseña” con:
  - Nueva contraseña.
  - Confirmación.
  - Reglas de longitud y coincidencia.
  - Aviso de que no hay verificación de contraseña anterior en el contrato actual; no simular una comprobación con un campo que el backend ignore.
- Manejo de errores:
  - Errores de validación por campo del backend.
  - `409` por usuario o correo duplicado, asociado a `username`/`email`.
  - Errores generales para `401`, `403`, `404` y red.
- Al guardar con éxito:
  - Invalidar `SESSION_QUERY_KEY` para actualizar topbar, navbar y tarjeta.
  - Si cambia `username`, redirigir con `buildProfilePath(nuevoUsername)`.
  - Mostrar confirmación de cambios guardados.
- No añadir “Dar de baja mi cuenta” ni botón de eliminación.

## Fase 5 — Contrato de autenticación y limpieza

- Cambiar `AuthTokensPayload` por una respuesta de acción sin `access` ni `refresh` (`message`/`detail` si se necesita). El frontend no lee tokens de la respuesta; las cookies HttpOnly siguen siendo el único transporte.
- Actualizar exports y tipos de `signIn`/refresh para no prometer tokens en JSON.
- Eliminar `CACHE_TAGS.BILLING` y `API_ENDPOINTS.BILLING` si siguen sin consumidores.
- Eliminar `src/features/auth/type.ts` si la comprobación de referencias confirma que es código muerto.
- Actualizar la documentación del frontend que mencione el selector de rol, los códigos históricos como códigos visibles o el almacenamiento de tokens; en particular revisar `docs/ANALISIS_AUTENTICACION_ROLES_FRONTEND.md`.

## Fuera de alcance y dependencias del backend

No se puede resolver solo desde frontend:

- Mostrar administración para usuarios con `is_staff`/`is_superuser` sin rol administrador: `/auth/me/` no expone esos flags y las cookies JWT no son legibles desde JS.
- Ocultar controles por permisos finos: `/auth/me/` no devuelve permisos y el catálogo de permisos requiere permiso de administración.
- Hacer efectivo un rol seleccionado en el backend: el selector se elimina y no se reemplaza por otra selección local.
- Baja de la cuenta propia: queda pospuesta.
- Persona, proyectos y publicaciones.

El backend puede seguir devolviendo tokens en el JSON durante la transición; el frontend simplemente dejará de declararlos y consumirlos.

## Pruebas y validación

### Tests unitarios/de componentes

- **Roles:** normalización de alias, conservación de códigos personalizados válidos, descarte de formatos inválidos, etiquetas de todos los códigos canónicos y detección de administrador.
- **Navegación multirrol:** un usuario con `ADM-S` y `DIR-E` ve los ítems de ambos; un rol personalizado solo accede a `/panel`; sin roles conocidos no obtiene accesos administrativos.
- **Rutas:** `isRouteAllowed` y `getNavigationForRoles` con un rol, múltiples roles, alias y roles desconocidos.
- **Selector:** confirmar que ya no existe el control de selección de rol ni el estado/aviso asociado.
- **Permisos:** catálogo de más de 100 elementos cargado en varias páginas; error en una página deshabilita guardar; catálogo vacío completo permite el estado correspondiente; invalidación de caché.
- **Registro:** campos opcionales vacíos se omiten; con valores se envían; fecha vacía nunca se envía como `""`; etiquetas de opcional presentes.
- **Perfil:** el PATCH contiene solo campos editables; `birth_date` vacío se envía como `null`; nunca aparecen flags privilegiados; cambio de contraseña solo envía `password`; errores `409` se asignan al campo; invalidación de sesión y redirección al cambiar `username`.
- Ajustar los tests existentes de `workspace` que dependen de `resolveInitialRole`/rol único y `system-roles`.

### Comandos obligatorios

```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

Para los tests de componentes React recordar `/** @jest-environment jsdom */`; el entorno global de Jest es `node`.

### Verificación manual con backend disponible

- Registro con y sin campos opcionales.
- Edición de todos los campos personales, limpieza de opcionales y cambio de contraseña.
- Usuario con múltiples roles: comprobar que la navegación refleja la unión y que no existe selector.
- Panel de permisos con un catálogo de más de 100 elementos, si el entorno de prueba lo permite.

## Criterios de aceptación

- No existe ningún selector de rol local en el workspace ni lógica que dependa de un rol escogido por el usuario.
- La navegación y las guardas de UI usan la unión de roles normalizados de la sesión.
- Los roles personalizados válidos se conservan y las etiquetas canónicas son consistentes en toda la aplicación.
- El panel de permisos nunca sincroniza con un catálogo parcial.
- Registro y perfil admiten los campos opcionales del backend con la distinción correcta entre omitir en registro y `null` al limpiar en edición.
- El perfil permite editar datos y contraseña sin enviar campos privilegiados.
- No se implementa baja de cuenta ni se realizan llamadas `DELETE` de usuario desde el nuevo flujo.
- Lint, type-check, tests y build pasan.

# Plan de alineación: módulo de usuarios en el panel de administración

## Supuesto de alcance

Se eliminará el módulo actual `src/features/users/**` y la página `src/app/panel/administracion/usuarios/page.tsx`, y se reconstruirá toda la gestión de usuarios como una funcionalidad exclusiva del panel de administración. No se incluye en la eliminación `src/features/auth/ProfileCard` ni `src/app/[username]/page.tsx`, que corresponden al perfil de la cuenta autenticada.

## Fase 1 — Eliminar el módulo actual

1. Eliminar completo `src/features/users/`:
   - `components/UserList.tsx`, `UserCard.tsx`, `UserForm.tsx`
   - `hooks/useUsers.ts`
   - `lib/userService.ts`, `lib/userUtils.ts`
   - `schemas.ts`, `types.ts`, `index.ts`
2. Reemplazar la página actual `src/app/panel/administracion/usuarios/page.tsx`; no reutilizar `UserList` ni `UserCard`.
3. Auditar referencias:
   - `src/app/panel/administracion/usuarios/page.tsx` es el único consumidor actual de `@/features/users`.
   - Decidir si también se elimina la redirección legacy `src/app/users/page.tsx` y la referencia `/users` en `src/proxy.ts`. Recomendación: eliminarla si no hay enlaces externos; si se conserva, dejarla solo como redirección de compatibilidad.
4. Mantener `API_ENDPOINTS.USERS` y los tipos paginados compartidos, porque el nuevo módulo sí los usará.

## Fase 2 — Crear el nuevo módulo de usuarios del panel

### Ubicación propuesta

Crear `src/features/admin-users/`, consumido únicamente por las rutas `/panel/administracion/usuarios`. Esto respeta la arquitectura feature-first del repo y evita que la lógica de administración quede dentro de archivos de ruta. Si se prefiere que los archivos vivan físicamente en `src/app/panel/administracion/usuarios/`, se puede cambiar la ubicación sin afectar el diseño.

```text
src/features/admin-users/
  components/
    UsersManager.tsx
    UserFiltersBar.tsx
    UserTable.tsx
    UserCard.tsx
    UserStatusBadge.tsx
    UserForm.tsx
    UserDetail.tsx
    UserRolesPanel.tsx
    DeleteUserDialog.tsx
  hooks/
    useAdminUsers.ts
    useAdminUser.ts
    useUserRoleAssignmentsByUser.ts
  service/
    admin-users.ts
  const/
    query-keys.ts
  schemas.ts
  types.ts
  index.ts
  __tests__/
```

### Contrato y tipos

Alinear el módulo exclusivamente con:

- `GET /api/users/` con `search`, `is_active`, `is_staff`, `is_superuser`, `include_inactive`, `page`, `page_size`.
- `GET /api/users/{id}/`
- `POST /api/users/`
- `PATCH /api/users/{id}/`
- `DELETE /api/users/{id}/` → soft-delete según contrato del backend.
- `GET /api/users/{id}/roles/` con `search`, `is_active`, `temporal_status`, `ordering`, `page`, `page_size`.

Reglas de contrato:

- Envoltorio `{ code, status, message, data }` desenvuelto por `defaultClient`.
- Listados paginados con `raw: true` y lectura de `data.results`, `count`, `total_pages`, `current_page`, `next_page`, `prev_page`.
- Errores decididos por código HTTP, no por `status` del body.
- Fechas ISO-8601 UTC; formularios convertir `datetime`/`date` correctamente.
- Campos opcionales vacíos enviados como `null` cuando backend espere nulos (`phone`, `birth_date`, `address`), no como `""`.
- `page_size` por defecto 20 y máximo 100.

### Tipos y validación

Definir en el nuevo módulo:

- `AdminUser`: `user_id`, `username`, `email`, `first_name`, `last_name`, `phone`, `birth_date`, `address`, `is_active`, `is_staff`, `is_superuser`, `date_joined`, `created_at`, `updated_at`, `last_login`.
- `AdminUserPage = PaginatedResponse<AdminUser>`.
- `AdminUserFilters`.
- `CreateAdminUserInput` y `UpdateAdminUserInput`.

Validación con Zod + React Hook Form:

- `username`: requerido, trim, longitud alineada al backend.
- `email`: requerido, trim, lowercase, formato válido.
- `password`: requerido en creación; opcional en edición.
- `first_name` y `last_name`: requeridos.
- `phone`: opcional, regex actual o la que confirme backend.
- `birth_date`: opcional, formato `YYYY-MM-DD`.
- `address`: opcional, máximo razonable.
- `is_active`, `is_staff`, `is_superuser`: booleanos.
- En edición, si `password` queda vacío, no enviarlo.
- Mapear errores de validación del backend a los campos `username`, `email`, etc., y mostrar error general para 403/404/409/500.

## Fase 3 — UI y flujos de usuarios

### Listado `/panel/administracion/usuarios`

Convertir la página en Client Component o envolver un componente cliente; **no hacer fetch desde Server Component** porque el cliente API no reenvía cookies HttpOnly en servidor y podría devolver 401.

Incluir:

- Búsqueda por username, email o nombre.
- Filtros:
  - estado activo/inactivo/todos;
  - `include_inactive` para mostrar cuentas dadas de baja lógica;
  - staff;
  - superusuario.
- Tabla responsive o cards en mobile con:
  - nombre completo;
  - username y email;
  - badges de activo/inactivo, staff y superusuario;
  - fecha de alta y último acceso si aplica;
  - acciones “Ver/Editar” y “Eliminar”.
- Paginación real usando metadatos del backend.
- Estados de carga con skeleton, vacío y error con reintento.
- Botón “Nuevo usuario”.
- Confirmación de eliminación con advertencia de soft-delete y texto explícito; evitar que un admin se elimine a sí mismo comparando con `session.user.user_id` y mostrando estado deshabilitado.

### Creación `/panel/administracion/usuarios/nuevo`

- Formulario completo de usuario.
- Password obligatorio en creación.
- Campos de cuenta y permisos agrupados visualmente: datos personales, credenciales, flags de acceso.
- Validación antes de enviar y manejo de errores del backend.
- Al crear: invalidar listado y redirigir al detalle o al listado con confirmación.

### Detalle y edición `/panel/administracion/usuarios/[id]`

- Cargar usuario por ID con React Query.
- Editar todos los campos; password opcional para cambio.
- Mostrar estado actual, fechas y flags.
- Acción “Eliminar usuario” con confirmación; tras soft-delete invalidar listado y redirigir.
- Manejar 404 con estado “Usuario no encontrado”.
- Añadir un segundo bloque o pestaña “Roles del usuario”.

### Roles dentro del detalle

Usar `GET /api/users/{id}/roles/` para mostrar:

- rol (`code`, `full_name`);
- fecha de asignación;
- expiración;
- `temporal_status` como badge (`VIGENTE`, `VENCIDO`, `INACTIVO`);
- `is_valid`;
- razón;
- `revoked_at` si existe;
- paginación y filtro por estado temporal.

Para asignar, editar o revocar roles, se recomienda no duplicar el módulo de asignaciones dentro de usuarios: enlazar a `/panel/administracion/asignaciones?user_id={id}` y extender esa página para leer y aplicar el `user_id` de la query. Así la lógica de mutaciones de asignaciones queda en un solo lugar.

## Fase 4 — Cerrar brechas de asignaciones y perfiles

Para terminar la alineación completa del panel:

1. **Editar asignaciones**
   - Añadir acción “Editar” en `UserRoleList`.
   - Formulario con `expires_at`, `is_active` y `assignment_reason`.
   - Usar `PATCH /api/user-roles/{assignment_id}/`.
   - Reutilizar el hook `updateAssignment` ya existente.

2. **Selectores en lugar de IDs manuales**
   - En `UserRoleForm`, reemplazar el campo numérico `user_id` por selector de usuarios cargado desde `/api/users/`.
   - Permitir `fixedUserId` cuando se llegue desde el detalle de un usuario.
   - Seleccionar roles desde `/api/roles/` en lugar de checkboxes estáticos, incluyendo `ADM-S` si el backend permite asignarlo.

3. **Filtros y query params**
   - Exponer filtros `user_id`, `role_id`, `is_active`, `temporal_status`, `search`, `ordering`.
   - Sincronizar `user_id` desde la URL con el listado y el formulario.

4. **Perfiles satélite**
   - `RoleProfileEditor` ya cubre los seis códigos; completar en `INV-E` todos los contadores de solo lectura que devuelve el backend.
   - Mantener validación de JSON para `GES-I` y mensajes de error claros.

## Fase 5 — Revisión de autenticación y contrato

Aunque auth ya está implementado, dejar verificados estos puntos antes de cerrar:

- Confirmar si login/refresh devuelve `access` y `refresh` en el body además de las cookies; actualmente el tipo lo declara pero el frontend no los usa. Ajustar `AuthTokensPayload` si el backend ya no los devuelve.
- Confirmar que todos los endpoints protegidos funcionan solo con cookie HttpOnly; si backend exige también cabecera Bearer, documentar y adaptar el cliente, aunque la estrategia actual evita guardar tokens en JS.
- Revisar la sesión ante cambios de rol: `useSession` usa `staleTime: 60_000`; considerar `refetchOnWindowFocus` o invalidar sesión cuando una petición devuelva 403 para reflejar roles vencidos sin recargar.
- Mantener la lógica de menús basada en `roles` y `primary_role` de `/auth/me/`, nunca en permisos deducidos del JWT.
- Verificar que `/api/users/` y el resto de endpoints se llamen desde cliente cuando dependan de cookies de sesión, o implementar reenvío explícito de cookies si se necesita SSR.

## Fase 6 — Pruebas y verificación

1. Tests unitarios de schemas y transformación de parámetros del servicio.
2. Tests de componentes:
   - validación de creación/edición;
   - eliminación de password vacío en edición;
   - mapeo de errores del backend;
   - estados de filtros y paginación.
3. Prueba manual/integración con backend real usando credenciales de administrador:
   - login;
   - `/auth/me/`;
   - listar, crear, editar y soft-delete de usuario;
   - consultar roles de usuario;
   - asignar y editar asignación;
   - crear/actualizar perfil satélite.
4. Ejecutar:
   - `pnpm type-check`
   - `pnpm lint`
   - `pnpm exec jest --runInBand`
   - `pnpm build`
5. No commitear credenciales de prueba ni archivos temporales.

## Criterios de aceptación

- `src/features/users` ya no existe y ninguna ruta importa el módulo viejo.
- `/panel/administracion/usuarios` funciona completamente en cliente, sin error 401 por falta de cookies en servidor.
- Se puede listar, buscar, filtrar, paginar, crear, editar y eliminar lógicamente usuarios.
- El detalle muestra datos y roles del usuario, y permite navegar a asignaciones con el usuario precargado.
- No se duplica la lógica de asignaciones/perfiles en dos features.
- Los errores HTTP y de validación del backend se muestran de forma comprensible.
- `type-check`, `lint`, tests y build pasan.

## Decisiones a confirmar antes de implementar

1. ¿Se elimina también la ruta legacy `/users` y su redirección, o se mantiene por compatibilidad?
2. ¿Se prefiere `src/features/admin-users/` como módulo exclusivo del panel, o los archivos físicamente dentro de `src/app/panel/administracion/usuarios/`?
3. En el detalle de usuario, ¿los roles deben ser solo consulta con enlace a Asignaciones, o se quiere también crear/revocar asignaciones y editar perfiles satélite desde esa misma pantalla?

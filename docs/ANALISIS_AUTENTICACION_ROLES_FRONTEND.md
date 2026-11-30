# Análisis de Autenticación, Roles y Usuarios — Guía de Implementación Frontend

> Documento generado a partir del estado **actual** del repositorio `backendObservatory`.
> Está orientado a quien va a consumir la API desde el frontend (React, Angular, Vue, etc.).
> Cubre: autenticación JWT, registro/login, gestión de usuarios, RBAC (roles y permisos),
> contratos de request/response, códigos de error y consideraciones de integración.

---

## 1. Stack y contexto

| Elemento                  | Versión / Valor                                               |
| ------------------------- | ------------------------------------------------------------- |
| Framework                 | Django `5.2.7`                                                |
| API                       | Django REST Framework `3.16.1`                                |
| JWT                       | `djangorestframework-simplejwt ^5.3.1`                        |
| Algoritmo de firma        | `RS256` (clave privada firma, pública verifica)               |
| Documentación             | `drf-spectacular ^0.29.0`                                     |
| Base de datos             | PostgreSQL                                                    |
| Prefijos de API           | `/api/auth/`, `/api/users/`, `/api/roles/`, `/api/personas/`  |
| Documentación interactiva | `/api/docs/swagger/`, `/api/docs/redoc/`, `/api/docs/schema/` |

`AUTH_USER_MODEL = "authentication.User"`.

---

## 2. Convenciones generales de la API

### 2.1 Envelope estándar de respuesta

**Todas** las respuestas pasan por `ResponseStandarizationMiddleware`, que envuelve el payload:

```json
{
	"code": 200,
	"status": "OK",
	"message": "Operación realizada con éxito",
	"data": {}
}
```

- `code`: código HTTP replicado en el cuerpo.
- `status`: etiqueta semántica (`OK`, `CREATED`, `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `VALIDATION_ERROR`, `INTERNAL_SERVER_ERROR`).
- `message`: mensaje legible.
- `data`: contenido real (objeto, lista o bloque paginado).

> **Regla práctica para el frontend:** usa siempre el **código HTTP** para decidir ramas de lógica.
> El campo `status` del cuerpo es informativo y en errores de autenticación/permisos de DRF
> puede valer `VALIDATION_ERROR` aunque el HTTP sea `401`/`403` (ver §9.2).

### 2.2 Respuesta paginada

Los listados usan `DynamicPageNumberPagination`:

```json
{
	"code": 200,
	"status": "OK",
	"message": "Operación realizada con éxito",
	"data": {
		"count": 123,
		"total_pages": 7,
		"current_page": 1,
		"next_page": "http://host/api/.../?page=2",
		"prev_page": null,
		"results": []
	}
}
```

- `page_size` por defecto: **20**, máximo **100**.
- Parámetros: `?page=<n>&page_size=<n>`.

### 2.3 Fechas y tipos

- Fechas: ISO-8601 (`2026-11-16T18:43:00Z`), `TIME_ZONE = UTC`.
- Fechas de calendario (`birth_date`): `YYYY-MM-DD`.
- Booleanos en query string: aceptan `true/1/false/0`.

### 2.4 Autenticación aceptada

`CookieJWTAuthentication` acepta **dos mecanismos** en cualquier endpoint protegido:

1. **Header** `Authorization: Bearer <access_token>` (clientes API, móvil, testing).
2. **Cookie** `HttpOnly` llamada `access_token` (navegadores).

Además **bloquea** cualquier petición cuyo usuario tenga `is_active = False`, aunque el token siga vigente.

---

## 3. Arquitectura de tokens

```
┌──────────────┐    POST /api/auth/login/     ┌─────────────────────┐
│   Frontend   │ ───────────────────────────► │  AuthService.login  │
│              │ ◄─────────────────────────── │  RS256 + roles      │
│              │  Set-Cookie access_token     └─────────────────────┘
│              │  Set-Cookie refresh_token
└──────────────┘
```

### 3.1 Configuración (`SIMPLE_JWT`)

| Parámetro                         | Valor          |
| --------------------------------- | -------------- |
| `ALGORITHM`                       | `RS256`        |
| `ACCESS_TOKEN_LIFETIME`           | **15 minutos** |
| `REFRESH_TOKEN_LIFETIME`          | **7 días**     |
| `ROTATE_REFRESH_TOKENS`           | `True`         |
| `BLACKLIST_AFTER_ROTATION`        | `True`         |
| `UPDATE_LAST_LOGIN`               | `True`         |
| `USER_ID_FIELD` / `USER_ID_CLAIM` | `user_id`      |
| `AUTH_HEADER_TYPES`               | `Bearer`       |

### 3.2 Cookies emitidas

| Cookie          | `HttpOnly` | `SameSite` | `Secure`                 | `Path`       | `Max-Age`          |
| --------------- | ---------- | ---------- | ------------------------ | ------------ | ------------------ |
| `access_token`  | Sí         | `Lax`      | `=True` si `DEBUG=False` | `/`          | 900 s (15 min)     |
| `refresh_token` | Sí         | `Lax`      | `=True` si `DEBUG=False` | `/api/auth/` | 604 800 s (7 días) |

> **Nota:** la cookie `refresh_token` está acotada al path `/api/auth/`, por lo que el navegador
> la envía tanto a `/api/auth/refresh/` como a `/api/auth/logout/`. Ver §6.4 y §10.
>
> ⚠️ **Migración:** antes el path era `/api/auth/refresh/`. Las cookies ya emitidas con el path
> antiguo no las borra el logout nuevo; esos usuarios deben volver a iniciar sesión una vez hasta
> que la cookie antigua expire (7 días).

### 3.3 Claims del Access Token

Emitidos por `AuthService.generate_tokens_for_user`:

```json
{
	"token_type": "access",
	"exp": 1763400000,
	"iat": 1763399100,
	"jti": "…",
	"user_id": 12,
	"roles": ["ADM-S", "ANA-S"],
	"role_codes": ["ADM-S", "ANA-S"],
	"role_ids": [1, 5],
	"role": "ADM-S",
	"primary_role": "ADM-S",
	"username": "jdoe",
	"email": "jdoe@uclv.cu",
	"full_name": "John Doe",
	"is_staff": false,
	"is_superuser": false
}
```

- Los roles se recalculan **en cada login y en cada refresh** (roles activos, no vencidos y con `Role.is_active=True`, ordenados por `display_order`).
- El refresh token incluye `roles` además de los claims estándar.

### 3.4 Jerarquía de roles

El rol “principal” (`role` / `primary_role`) es el **primer rol activo** ordenado por
`display_order` ascendente (menor valor = mayor jerarquía).

---

## 4. Catálogo de endpoints

### Resumen

| Método | Endpoint                    | Auth                  | Permiso RBAC (si aplica)     |
| ------ | --------------------------- | --------------------- | ---------------------------- |
| POST   | `/api/auth/signup/`         | Público               | —                            |
| POST   | `/api/auth/login/`          | Público               | —                            |
| POST   | `/api/auth/refresh/`        | Público (cookie/body) | —                            |
| POST   | `/api/auth/logout/`         | Requerido             | —                            |
| GET    | `/api/users/`               | Requerido             | Admin (validado en servicio) |
| POST   | `/api/users/`               | Requerido             | Admin (validado en servicio) |
| GET    | `/api/users/{id}/`          | Requerido             | Admin o dueño                |
| PATCH  | `/api/users/{id}/`          | Requerido             | Admin o dueño                |
| DELETE | `/api/users/{id}/`          | Requerido             | Admin o dueño                |
| GET    | `/api/roles/`               | Requerido             | `roles:list`                 |
| POST   | `/api/roles/`               | Requerido             | `roles:create`               |
| GET    | `/api/roles/{id}/`          | Requerido             | `roles:retrieve`             |
| PUT    | `/api/roles/{id}/`          | Requerido             | `roles:update`               |
| DELETE | `/api/roles/{id}/`          | Requerido             | `roles:delete`               |
| GET    | `/api/roles/{id}/permisos/` | Requerido             | `roles:list_permissions`     |
| POST   | `/api/roles/{id}/permisos/` | Requerido             | `roles:assign_permissions`   |
| DELETE | `/api/roles/{id}/permisos/` | Requerido             | `roles:revoke_permissions`   |
| PUT    | `/api/roles/{id}/permisos/` | Requerido             | `roles:sync_permissions`     |
| GET    | `/api/roles/permisos/`      | Requerido             | `permissions:list`           |
| POST   | `/api/roles/permisos/`      | Requerido             | `permissions:create`         |
| GET    | `/api/roles/permisos/{id}/` | Requerido             | `permissions:retrieve`       |
| PUT    | `/api/roles/permisos/{id}/` | Requerido             | `permissions:update`         |
| DELETE | `/api/roles/permisos/{id}/` | Requerido             | `permissions:delete`         |

> Un **superusuario** (`is_superuser=True`) omite todas las verificaciones RBAC.

---

## 5. Registro de usuarios (`signup`)

### 5.1 `POST /api/auth/signup/`

Registro **público**. Crea un usuario con `is_active=True`, `is_staff=False`, `is_superuser=False`
(aunque el cliente envíe esas flags, se ignoran por seguridad).

**Request**

```http
POST /api/auth/signup/
Content-Type: application/json

{
  "username": "jdoe",
  "email": "jdoe@uclv.cu",
  "password": "StrongPassword2026!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+5355555555",
  "birth_date": "1995-04-12",
  "address": "Calle 1 #234, Santa Clara"
}
```

**Campos**

| Campo        | Requerido | Reglas                                                            |
| ------------ | --------- | ----------------------------------------------------------------- |
| `username`   | Sí        | 3–50 chars, único (case-insensitive)                              |
| `email`      | Sí        | Email válido, único (case-insensitive), se normaliza a minúsculas |
| `password`   | Sí        | 8–128 chars                                                       |
| `first_name` | Sí        | 1–128 chars, no vacío                                             |
| `last_name`  | Sí        | 1–250 chars, no vacío                                             |
| `phone`      | No        | Regex `^\+?[0-9\s\-()]{7,20}$`                                    |
| `birth_date` | No        | Fecha `YYYY-MM-DD`, no futura                                     |
| `address`    | No        | Texto libre                                                       |

**Respuesta `201 Created`**

```json
{
	"code": 201,
	"status": "CREATED",
	"message": "Operación realizada con éxito",
	"data": {
		"user_id": 15,
		"username": "jdoe",
		"email": "jdoe@uclv.cu",
		"first_name": "John",
		"last_name": "Doe",
		"phone": "+5355555555",
		"birth_date": "1995-04-12",
		"address": "Calle 1 #234, Santa Clara",
		"is_active": true,
		"is_staff": false,
		"is_superuser": false,
		"date_joined": "2026-11-16T18:43:00Z",
		"created_at": "2026-11-16T18:43:00Z",
		"updated_at": null,
		"last_login": null
	}
}
```

**Errores**

| HTTP  | `status`           | Cuándo                                              |
| ----- | ------------------ | --------------------------------------------------- |
| `400` | `VALIDATION_ERROR` | Datos inválidos (formato, longitudes, fecha futura) |
| `409` | `CONFLICT`         | `username` o `email` ya existen                     |

> ⚠️ El signup **NO** devuelve tokens ni abre sesión. Tras registrarse hay que llamar a `/api/auth/login/`.

---

## 6. Login, refresh y logout

### 6.1 `POST /api/auth/login/`

Acepta **usuario o email** en el campo `username`.

**Request**

```json
{
	"username": "jdoe",
	"password": "StrongPassword2026!"
}
```

**Respuesta `200 OK`** (cuerpo + cookies)

```json
{
	"code": 200,
	"status": "OK",
	"message": "Login exitoso",
	"data": {
		"message": "Login exitoso",
		"detail": "Login exitoso",
		"access": "<jwt_access>",
		"refresh": "<jwt_refresh>"
	}
}
```

Además se setean las cookies `access_token` y `refresh_token` (ver §3.2).

**Errores**

| HTTP  | `status`           | Cuándo                                             |
| ----- | ------------------ | -------------------------------------------------- |
| `400` | `VALIDATION_ERROR` | Falta `username` o `password`                      |
| `401` | `UNAUTHORIZED`     | Credenciales inválidas (`InvalidCredentialsError`) |
| `401` | `UNAUTHORIZED`     | Usuario inactivo (`UserInactiveError`)             |

> El access token incluye los claims de rol de §3.3. Se actualiza `last_login`.

### 6.2 `POST /api/auth/refresh/`

Rotación obligatoria (**RTR**): valida el refresh, **reevalúa los roles vigentes**, emite un nuevo
par y añade el refresh anterior a la blacklist.

**Request** (selecciona una opción)

- **Opción A — Cookie:** el navegador envía automáticamente `refresh_token` (path `/api/auth/`).
  No se requiere body.
- **Opción B — Body:** `{ "refresh": "<jwt_refresh>" }`.

**Respuesta `200 OK`** — igual estructura que login (nuevos `access` y `refresh` en `data`) + cookies actualizadas.

**Errores**

| HTTP  | `status`       | Cuándo                                                     |
| ----- | -------------- | ---------------------------------------------------------- |
| `400` | `BAD_REQUEST`  | No se suministró refresh (`MissingTokenError`)             |
| `401` | `UNAUTHORIZED` | Token inválido/expirado/en blacklist (`TokenRevokedError`) |
| `401` | `UNAUTHORIZED` | Usuario inexistente o inactivo                             |

> ⚠️ **No reutilices** el refresh anterior: al rotar se invalida. Si dos peticiones concurrentes
> intentan refrescar con el mismo token, una fallará. Implementa **single-flight/mutex** en el frontend.

### 6.3 `DELETE` — n/a

No existe endpoint de “me/perfil”. Para conocer el usuario actual, decodifica el access token o
llama a `GET /api/users/{id}/` con el `user_id` del token.

### 6.4 `POST /api/auth/logout/`

Requiere autenticación (`IsAuthenticated`). Añade el refresh a la blacklist y **borra ambas cookies**.

**Request**

El refresh puede enviarse en el body o, preferentemente, omitirse: la cookie `refresh_token`
(`Path=/api/auth/`) se envía automáticamente y el backend la toma de `request.COOKIES`.

```json
{ "refresh": "<jwt_refresh>" }
```

> **Nota:** con `AUTH_COOKIE_REFRESH_PATH=/api/auth/`, el navegador envía la cookie al logout
> y el backend blacklistea el refresh. El body con `refresh` queda como fallback para clientes
> que no usen cookies. El frontend **no necesita** almacenar el refresh (solo cookies HttpOnly).

**Respuesta `200 OK`**

```json
{
	"code": 200,
	"status": "OK",
	"message": "Sesión cerrada con éxito",
	"data": {
		"message": "Sesión cerrada con éxito",
		"detail": "Sesión cerrada con éxito"
	}
}
```

Si el refresh ya estaba revocado (p. ej. sesión expirada), el logout **igual responde 200** y limpia cookies.

---

## 7. Flujo recomendado en el frontend

### 7.1 Diagrama

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant API as Backend

    U->>F: credenciales
    F->>API: POST /api/auth/login/
    API-->>F: 200 + cookies HttpOnly + {access, refresh}
    F->>F: cookies HttpOnly gestionadas por el navegador (sin almacenar tokens)
    F->>API: GET /api/users/ (cookie access_token)
    API-->>F: 200
    Note over F,API: 15 min después el access expira
    F->>API: POST /api/auth/refresh/ (cookie refresh_token)
    API-->>F: 200 + nuevo par (rotación + blacklist del anterior)
    F->>API: reintentar petición original
    U->>F: logout
    F->>API: POST /api/auth/logout/ (cookie refresh_token)
    API-->>F: 200 (cookies borradas)
```

### 7.2 Estrategia de almacenamiento

| Escenario                                             | Recomendación                                                                                                     |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Solo navegador, mismo dominio o CORS con credenciales | Cookies `HttpOnly` (más seguro). Usar `fetch(..., { credentials: "include" })`.                                   |
| SPA cross-origin sin cookies                          | Usar `Authorization: Bearer` con el `access` del body. Guardar `access` en memoria y `refresh` con cuidado (XSS). |
| App móvil                                             | Header `Bearer`.                                                                                                  |

> El login devuelve los tokens **también en el body**, lo que permite ambos modos. Si eliges cookies,
> puedes ignorar el body.

### 7.3 Renovación automática (ejemplo con `fetch`)

> En el modo cookie recomendado no se almacena ningún token en JS: el navegador envía
> `access_token` y `refresh_token` automáticamente. El ejemplo siguiente cubre ambos modos
> (memoria + `Authorization: Bearer`); si usas cookies puedes omitir las variables de token.

```ts
const API = "http://127.0.0.1:8000";

let accessToken: string | null = null;
let refreshToken: string | null = null;

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
	const headers = new Headers(init.headers);
	headers.set("Content-Type", "application/json");
	if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

	const res = await fetch(`${API}${path}`, {
		...init,
		headers,
		credentials: "include", // necesario si usas cookies
	});

	if (res.status === 401 && retry) {
		const ok = await refreshSession();
		if (ok) return request<T>(path, init, false);
	}

	const body = res.status === 204 ? null : await res.json();
	if (!res.ok) throw new ApiError(res.status, body);
	return body as T;
}

let refreshing: Promise<boolean> | null = null;
function refreshSession(): Promise<boolean> {
	if (refreshing) return refreshing; // single-flight
	refreshing = (async () => {
		try {
			const res = await fetch(`${API}/api/auth/refresh/`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify(refreshToken ? { refresh: refreshToken } : {}),
			});
			if (!res.ok) return false;
			const body = await res.json();
			accessToken = body?.data?.access ?? null;
			refreshToken = body?.data?.refresh ?? null;
			return true;
		} finally {
			refreshing = null;
		}
	})();
	return refreshing;
}
```

### 7.4 Login con cookies

```ts
async function login(username: string, password: string) {
	const res = await fetch(`${API}/api/auth/login/`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		credentials: "include",
		body: JSON.stringify({ username, password }),
	});
	const body = await res.json();
	if (!res.ok) throw new ApiError(res.status, body);

	// Con cookies HttpOnly no hace falta guardar los tokens:
	// el navegador los envía a /api/auth/ y al logout.
	return body.data;
}
```

### 7.5 CORS y credenciales (importante)

- En desarrollo, `.env` tiene `CORS_ALLOW_ALL_ORIGINS=True`.
- **Pero** `CORS_ALLOW_CREDENTIALS` **no está configurado** (por defecto `False` en
  `django-cors-headers`). Para que el navegador acepte/enviar cookies cross-origin, el backend
  debe definir `CORS_ALLOW_CREDENTIALS = True` y **no** usar `*` como origin.
- Si el frontend corre en otro origen (p. ej. `localhost:5173` → `localhost:8000`),
  configura `CORS_ALLOWED_ORIGINS` con el origen exacto y `CORS_ALLOW_CREDENTIALS=True`.
- En `DEBUG=True` la cookie va sin `Secure` (HTTP). En producción requiere HTTPS.

### 7.6 Guardias de ruta y UI

- **Autenticado:** hay `accessToken` válido o petición a endpoint protegido no devuelve 401.
- **Roles:** lee `roles`/`role_codes` del JWT.
- **Permisos finos:** el token **no** incluye permisos; el backend valida permisos contra la BD.
  Para ocultar botones usa `roles` o consulta el catálogo. Si necesitas chequeo fino en cliente,
  deberás añadir un endpoint tipo `/api/auth/me` que devuelva permisos (no existe hoy).

---

## 8. Gestión de usuarios (`/api/users/`)

### 8.1 Modelo de usuario expuesto

| Campo                     | Tipo             | Notas                   |
| ------------------------- | ---------------- | ----------------------- |
| `user_id`                 | int              | PK                      |
| `username`                | string           | único                   |
| `email`                   | email            | único                   |
| `first_name`, `last_name` | string           |                         |
| `phone`                   | string \| null   |                         |
| `birth_date`              | date \| null     |                         |
| `address`                 | string \| null   |                         |
| `is_active`               | bool             | baja lógica             |
| `is_staff`                | bool             | personal administrativo |
| `is_superuser`            | bool             | privilegios totales     |
| `date_joined`             | datetime         |                         |
| `created_at`              | datetime         |                         |
| `updated_at`              | datetime \| null |                         |
| `last_login`              | datetime \| null |                         |

> `photo`, `roles`, `research_areas` existen en el modelo pero **no** se exponen en este DTO.

### 8.2 `GET /api/users/` — Listar (solo admin)

**Auth:** `IsAuthenticated` + validación de admin en el servicio (`is_staff`, `is_superuser`
o rol `ADM-S`/`ADMIN`).

**Query params**

| Param               | Tipo   | Descripción                                     |
| ------------------- | ------ | ----------------------------------------------- |
| `page`, `page_size` | int    | paginación (default 20, máx 100)                |
| `search` \| `q`     | string | busca en username, email, first_name, last_name |
| `is_active`         | bool   | filtra estado                                   |
| `is_staff`          | bool   | filtra staff                                    |
| `is_superuser`      | bool   | filtra superusuario                             |
| `include_inactive`  | bool   | incluye bajas lógicas                           |

**Respuesta `200`** → envelope paginado con `results: UserOutput[]`.

**Errores:** `403 FORBIDDEN` (`UserForbiddenError`) si el actor no es admin.

### 8.3 `POST /api/users/` — Crear (solo admin)

**Body** (`UserCreateInputSerializer`): igual que signup **más** `is_staff`, `is_superuser`,
`is_active` (booleanos opcionales).

```json
{
	"username": "analista1",
	"email": "analista1@uclv.cu",
	"password": "StrongPassword2026!",
	"first_name": "Ana",
	"last_name": "Lista",
	"phone": "+5355000000",
	"birth_date": "1990-01-01",
	"address": "…",
	"is_staff": true,
	"is_superuser": false,
	"is_active": true
}
```

**Respuesta `201`** → `data: UserOutput`.

**Errores:** `400 VALIDATION_ERROR`, `403 FORBIDDEN`, `409 CONFLICT` (email/username duplicado).

### 8.4 `GET /api/users/{id}/` — Detalle

Permitido a **admin** o al **propio usuario** (`user_id` del actor).
**Respuesta `200`** → `data: UserOutput`. Errores: `403`, `404`.

### 8.5 `PATCH /api/users/{id}/` — Actualización parcial

Todos los campos opcionales (`username`, `email`, `password`, `first_name`, `last_name`,
`phone`, `birth_date`, `address`, `is_staff`, `is_superuser`, `is_active`).

- Dueño: puede editar datos personales, **no** `is_staff`/`is_superuser`/`is_active` → `403`.
- Admin: puede editar todo.
- Si se envía `password`, se re-hashea.
- `updated_at` se actualiza automáticamente.

**Respuesta `200`** → `data: UserOutput`.

### 8.6 `DELETE /api/users/{id}/` — Baja lógica

Admin o dueño. Marca `is_active=False` (no borra fila).
**Respuesta `204 No Content`** (sin body).

---

## 9. RBAC: roles y permisos

### 9.1 Modelo conceptual

```
User ──< UserRole >── Role ──< RolePermission >── Permission
```

| Entidad          | Tabla         | Campos relevantes                                                                            |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------- |
| `Role`           | `rol`         | `role_id`, `code` (`XXX-X`), `full_name`, `description`, `is_active`, `display_order`        |
| `Permission`     | `permiso`     | `permission_id`, `code` (`modulo:accion`), `description`                                     |
| `RolePermission` | `rol_permiso` | `role`, `permission`, `created_at`                                                           |
| `UserRole`       | `usuario_rol` | `user`, `role`, `assigned_at`, `expires_at`, `is_active`, `assignment_reason`, `assigned_by` |

Reglas:

- Un rol se considera vigente si: `UserRole.is_active=True` **y** `Role.is_active=True`
  **y** (`expires_at IS NULL` o `>= hoy`).
- `UserRole` tiene unicidad `(user, role)` solo para asignaciones activas.
- Código de rol: regex `^[A-Z]{3}-[A-Z]$` (ej. `ADM-S`, `DIR-E`, `ANA-S`, `INV-E`).
- Código de permiso: regex `^[a-z_]+:[a-z_]+$` (ej. `roles:list`, `usuario:crear`).

### 9.2 Cómo se autoriza en el backend

- Vistas RBAC usan `IsAuthenticated + HasRequiredPermission`.
- `HasRequiredPermission` toma el permiso del mapa `required_permissions_by_method` según el método HTTP.
- Lee los roles del **JWT** (`request.auth.payload["roles"]`), con fallback a `user.user_roles` si no hay token.
- Consulta en BD `rol_permiso` → `permiso` para verificar que alguno de esos roles tenga el permiso.
- `is_superuser=True` bypass total.

> ⚠️ **Detalle del envelope en 403 RBAC:** cuando `HasRequiredPermission` devuelve `False`, DRF lanza
> `PermissionDenied`. El handler global lo envuelve como `status: "VALIDATION_ERROR"` (HTTP 403) con
> `data: { "detail": "Acceso denegado: se requiere el permiso '...'" }`. Nuevamente: **usa el HTTP status**,
> no el string `status`, para decidir.

### 9.3 Catálogo de permisos (`PermissionCode`)

```
roles:list, roles:retrieve, roles:create, roles:update, roles:delete,
roles:list_permissions, roles:assign_permissions,
roles:revoke_permissions, roles:sync_permissions,
permissions:list, permissions:retrieve, permissions:create,
permissions:update, permissions:delete
```

> Este enum es la **referencia** de permisos que protegen los endpoints actuales de roles/permisos.
> Los permisos deben existir en la tabla `permiso` y estar asociados a un rol para que un usuario
> no-superusuario pueda operar.

### 9.4 Endpoints de Roles

#### `GET /api/roles/` — Listar (`roles:list`)

Query: `page`, `page_size`, `search` (código/nombre/descripción), `is_active`, `is_assignable`
(**ignorado**, ver §10), `include_inactive`.

**Respuesta `200`** → envelope paginado con `results: RoleOutput[]`:

```json
{
	"role_id": 1,
	"code": "ADM-S",
	"full_name": "Administrador del Sistema",
	"description": "Acceso total",
	"is_active": true,
	"is_assignable": true,
	"display_order": 1,
	"permissions": [{ "permission_id": 3, "code": "roles:list", "description": "Listar roles" }]
}
```

#### `POST /api/roles/` — Crear (`roles:create`)

```json
{
	"code": "ANA-J",
	"full_name": "Analista Junior",
	"description": "Análisis básico",
	"is_active": true,
	"is_assignable": true,
	"display_order": 20
}
```

- `code` se normaliza a mayúsculas y debe cumplir `XXX-X`.
- `display_order` ≥ 0 (menor = mayor jerarquía).
- `is_assignable` es **aceptado pero no persistido** (ver §10).
- Respuesta `201` → `data: RoleOutput` (con `permissions: []`).
- Errores: `400`, `403`, `409` (código duplicado).

#### `GET /api/roles/{id}/` — Detalle (`roles:retrieve`)

Respuesta `200` → `data: RoleOutput` con `permissions`.
Errores: `403`, `404`.

#### `PUT /api/roles/{id}/` — Actualizar (`roles:update`)

Acepta los mismos campos que creación, todos opcionales (actualización de campos presentes).
Respuesta `200` → `data: RoleOutput` con `permissions`.
Errores: `400`, `403`, `404`, `409`.

#### `DELETE /api/roles/{id}/` — Eliminar (`roles:delete`)

Borrado **físico** del rol (las filas de `rol_permiso` caen por FK). Respuesta `204`.

> ⚠️ Un rol referenciado por `UserRole` con `on_delete=RESTRICT` puede impedir el borrado
> si existen asignaciones. El error se manifestaría como 500 (no hay manejo de dominio específico).

### 9.5 Endpoints de permisos de un rol

Todas bajo `/api/roles/{id}/permisos/`. El `id` es el `role_id`.

| Método   | Permiso                    | Body                          | Comportamiento                 | Respuesta            |
| -------- | -------------------------- | ----------------------------- | ------------------------------ | -------------------- |
| `GET`    | `roles:list_permissions`   | —                             | Lista permisos del rol         | `data: Permission[]` |
| `POST`   | `roles:assign_permissions` | `{ "permission_ids": [1,2] }` | Agrega (idempotente)           | `data: Permission[]` |
| `DELETE` | `roles:revoke_permissions` | `{ "permission_ids": [1,2] }` | Quita indicados                | `data: Permission[]` |
| `PUT`    | `roles:sync_permissions`   | `{ "permission_ids": [1,2] }` | Deja **exactamente** esa lista | `data: Permission[]` |

Reglas de body:

- `assign`/`revoke`: lista **no vacía**.
- `sync`: lista puede ser vacía (deja el rol sin permisos).
- Todos los IDs deben existir → `404 NOT_FOUND` (`PermissionNotFoundError`).
- Los endpoints devuelven la **lista resultante** de permisos del rol.

`Permission`:

```json
{ "permission_id": 5, "code": "roles:create", "description": "Crear roles" }
```

### 9.6 Endpoints del catálogo de Permisos

Bajo `/api/roles/permisos/`.

#### `GET /api/roles/permisos/` — Listar (`permissions:list`)

Query: `page`, `page_size`, `search` (código/descripción).
Respuesta `200` → envelope paginado con `results: Permission[]`.

#### `POST /api/roles/permisos/` — Crear (`permissions:create`)

```json
{ "code": "publicacion:crear", "description": "Crear publicaciones" }
```

- `code` debe cumplir `^[a-z_]+:[a-z_]+$`.
- Respuesta `201` → `data: Permission`.
- Errores: `400`, `403`, `409`.

#### `GET /api/roles/permisos/{id}/` — Detalle (`permissions:retrieve`)

Respuesta `200` → `data: Permission`. Errores: `403`, `404`.

#### `PUT /api/roles/permisos/{id}/` — Actualizar (`permissions:update`)

`{ "code"?: "...", "description"?: "..." }`. Respuesta `200` → `data: Permission`.

#### `DELETE /api/roles/permisos/{id}/` — Eliminar (`permissions:delete`)

Borrado físico. Respuesta `204`.

---

## 10. Lo que **NO** existe hoy (limitaciones para el frontend)

Estas funcionalidades están modeladas o bosquejadas pero **no tienen endpoints** o tienen
inconsistencias. Tenlo en cuenta antes de planificar pantallas:

1. **Asignar/quitar roles a un usuario:** no hay endpoint. `UserRole` solo se gestiona por ORM/admin.
   No existe `POST /api/users/{id}/roles/`. Es el mayor gap para una UI de administración de usuarios.
2. **Solicitudes de rol (`RoleRequest`):** el modelo `solicitud_rol` existe (con estados
   `PENDIENTE`/`APROBADA`/`RECHAZADA`) pero **no hay router/endpoint**.
3. **`/api/auth/me`:** no existe. El perfil actual se obtiene decodificando el JWT o
   `GET /api/users/{user_id}/`.
4. **Cambio de contraseña / recuperación (forgot/reset):** no implementados.
5. **Verificación de email:** no implementada (el signup deja `is_active=True` directamente).
6. **`is_assignable` de roles:** el serializador y la vista lo aceptan, pero **la tabla `rol` no
   tiene la columna `es_asignable`** y el repositorio SQL lo ignora (`has_asignable=False`);
   la salida siempre devuelve `true`. No lo uses como filtro real.
7. **Perfiles por rol e investigación:** existen `ExecutiveInfo`, `AnalystInfo`,
   `ExternalResearcherInfo`, `InformationManagerInfo`, `SubjectMatterExpertInfo`,
   `ScienceCommunicatorInfo`, `ResearchArea`, `UserResearchArea`, pero **sin endpoints**.
8. **`photo` del usuario:** está en el modelo (`BinaryField`) pero no se expone ni hay upload.
9. **Roles predefinidos / seeds:** no hay señal que cree roles, permisos ni un admin inicial.
   `post_migrate` solo siembra entidades de `backend` (Persona, Proyecto, etc.). Para probar RBAC
   hay que crear roles/permisos manualmente (ORM, shell o la propia API con un superusuario).
10. **Logout vía cookie:** la cookie `refresh_token` (`Path=/api/auth/`) llega a `/logout/`, por lo
    que la revocación funciona sin enviar el refresh en el body.

---

## 11. Matriz de errores y cómo manejarlos en el frontend

### 11.1 Errores de dominio (`BaseError`) — envelope respetado

```json
{
	"code": 409,
	"status": "CONFLICT",
	"message": "Ya existe un usuario con el correo electrónico 'x@y.cu'.",
	"data": {}
}
```

| HTTP  | status         | Ejemplo                                                  |
| ----- | -------------- | -------------------------------------------------------- |
| `400` | `BAD_REQUEST`  | `MissingTokenError` (refresh ausente)                    |
| `401` | `UNAUTHORIZED` | credenciales inválidas, usuario inactivo, token revocado |
| `403` | `FORBIDDEN`    | usuario no admin, permisos insuficientes en servicio     |
| `404` | `NOT_FOUND`    | usuario/rol/permiso no encontrado                        |
| `409` | `CONFLICT`     | username/email/código duplicado                          |

### 11.2 Errores de DRF (validación, auth, permisos de clase)

Se envuelven como:

```json
{
	"code": 400,
	"status": "VALIDATION_ERROR",
	"message": "Error en la validacion de datos",
	"data": { "username": ["Este campo es requerido."] }
}
```

- `400` validación de serializers.
- `401` falta de credenciales / token inválido (puede venir como `VALIDATION_ERROR`).
- `403` permisos RBAC de clase (`HasRequiredPermission`), con `data.detail`.

### 11.3 Error no controlado

```json
{
	"code": 500,
	"status": "INTERNAL_SERVER_ERROR",
	"message": "Ha ocurrido un error inesperado en el servidor. Por favor, intente más tarde.",
	"data": null
}
```

### 11.4 Recomendación de manejo

```ts
class ApiError extends Error {
	constructor(
		public httpStatus: number,
		public body: any
	) {
		super(body?.message ?? "Error");
	}
}

// 401 → intentar refresh; si falla → limpiar sesión y redirigir a login
// 403 → mostrar "sin permisos" (revisar body.data.detail)
// 404 → recurso inexistente
// 409 → mostrar mensaje de duplicado
// 400 → mapear body.data a errores de formulario
```

---

## 12. Ejemplos rápidos con cURL

```bash
# Registro
curl -i -X POST http://127.0.0.1:8000/api/auth/signup/ \
  -H 'Content-Type: application/json' \
  -d '{"username":"jdoe","email":"jdoe@uclv.cu","password":"StrongPassword2026!","first_name":"John","last_name":"Doe"}'

# Login (guarda cookies en cookie.jar)
curl -i -c cookie.jar -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H 'Content-Type: application/json' \
  -d '{"username":"jdoe","password":"StrongPassword2026!"}'

# Listar usuarios usando cookie
curl -b cookie.jar http://127.0.0.1:8000/api/users/

# Refrescar usando cookie
curl -i -b cookie.jar -c cookie.jar -X POST http://127.0.0.1:8000/api/auth/refresh/

# Logout enviando el refresh en el body
curl -i -b cookie.jar -X POST http://127.0.0.1:8000/api/auth/logout/ \
  -H 'Content-Type: application/json' -d '{"refresh":"<jwt_refresh>"}'

# Crear un rol (requiere un usuario con permiso roles:create)
curl -X POST http://127.0.0.1:8000/api/roles/ \
  -H 'Authorization: Bearer <access>' -H 'Content-Type: application/json' \
  -d '{"code":"ANA-J","full_name":"Analista Junior","display_order":20}'

# Asignar permisos a un rol
curl -X POST http://127.0.0.1:8000/api/roles/1/permisos/ \
  -H 'Authorization: Bearer <access>' -H 'Content-Type: application/json' \
  -d '{"permission_ids":[1,2,3]}'
```

---

## 13. Checklist de implementación frontend

- [ ] Configurar base URL y `credentials: "include"` (si se usan cookies).
- [ ] Implementar `login()` leyendo `data.access`/`data.refresh` y/o confiando en cookies.
- [x] Logout revoca el refresh vía cookie (la cookie viaja a `/logout/` con `Path=/api/auth/`).
- [ ] Implementar refresh con **single-flight** y reintento de la petición original ante `401`.
- [ ] Limpiar estado + redirigir a login cuando el refresh falle (`401`).
- [ ] Decodificar `roles`/`role_codes`/`primary_role` del access para menús/guardias.
- [ ] Manejar envelope `{code,status,message,data}` y, en listados, `data.results`.
- [ ] Mapear `400` → errores por campo (`data` es dict campo→lista).
- [ ] Usar el **HTTP status** para auth/permisos, no el string `status`.
- [ ] Considerar que no hay endpoint para asignar roles a usuarios ni `/me`: planificar alternativas.
- [ ] Coordinar con backend `CORS_ALLOW_CREDENTIALS=True` + `CORS_ALLOWED_ORIGINS` si el front está en otro origen.

---

## 14. Referencia rápida de archivos relevantes

| Tema                                 | Archivo                                                           |
| ------------------------------------ | ----------------------------------------------------------------- |
| Settings JWT/cookies/CORS            | `observatorio/settings.py`                                        |
| Rutas raíz                           | `observatorio/urls.py`                                            |
| Login/refresh/logout/signup          | `authentication/auth/views/auth_views.py`                         |
| Serializers de auth + claims         | `authentication/auth/serializers/auth_serializers.py`             |
| Lógica de tokens/roles               | `authentication/auth/services/auth_service.py`                    |
| Autenticación híbrida cookie/Bearer  | `authentication/auth/backends/cookie_jwt_backend.py`              |
| Modelos Usuario/Rol/Permiso/UserRole | `authentication/users/models.py`, `authentication/models.py`      |
| Endpoints de usuarios                | `authentication/users/views/user_views.py`                        |
| Endpoints de roles                   | `authentication/roles/views/role_views.py`                        |
| Endpoints de permisos                | `authentication/roles/views/permission_views.py`                  |
| Verificación RBAC                    | `authentication/roles/decorators/permission_decorators.py`        |
| Catálogo de permisos                 | `authentication/roles/enums/permission_codes.py`                  |
| Envelope de respuestas               | `infraestructure/middlewares/response/response_standarization.py` |
| Handler global de errores            | `backend/utils/exceptions/exceptions.py`                          |
| Paginación                           | `backend/utils/paginators/pagination.py`                          |

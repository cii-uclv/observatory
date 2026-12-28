# Configuración del nuevo frontend

Guía paso a paso para crear un repositorio nuevo replicando la configuración, convenciones y buenas prácticas del proyecto **observatory** (Next.js 16 + React 19 + Tailwind v4 + shadcn/ui).

> Stack objetivo: Next.js 16.1.1, React 19.2.3, TypeScript 5 estricto, Tailwind CSS v4, shadcn/ui (`new-york`, `neutral`), pnpm 10, Vitest + Testing Library, Husky + commitlint + lint-staged.

---

## 0. Decisiones del proyecto

| Tema               | Decisión                                                                             |
| ------------------ | ------------------------------------------------------------------------------------ |
| Gestor de paquetes | pnpm 10, con `pnpm-lock.yaml` **versionado**                                         |
| Node               | 22 LTS (mínimo 20)                                                                   |
| Estructura         | Feature-first sobre App Router, alias `@/*` → `./src/*`                              |
| UI                 | shadcn/ui en `src/components/ui` (no crear `primitives/`)                            |
| Testing            | Vitest + Testing Library (Jest no se replica: en el repo actual no está configurado) |
| Auth               | Cookies HttpOnly + proxy `/api` (sin `next-auth` por ahora)                          |
| Commits            | Conventional Commits vía commitlint                                                  |
| Ramas              | `main`, `develop` (default), `feature/*`, `fix/*`, `hotfix/*`, `refactor/*`          |

---

## 1. Prerrequisitos

```bash
node -v        # >= 20 (recomendado 22)
corepack enable
pnpm -v        # >= 10
git --version
```

---

## 2. Crear el repositorio y el proyecto

```bash
pnpm create next-app@latest <nuevo-frontend> \
  --ts --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --use-pnpm

cd <nuevo-frontend>
git branch -M develop
```

Al finalizar, verificar:

- Existe `src/app/`
- `tsconfig.json` tiene `"paths": { "@/*": ["./src/*"] }`
- `postcss.config.mjs` usa `@tailwindcss/postcss`

### Versión de Node y pnpm

Crear `.nvmrc`:

```
22
```

En `package.json` agregar:

```json
"engines": { "node": ">=20" },
"packageManager": "pnpm@10.0.0"
```

Crear `pnpm-workspace.yaml`:

```yaml
packages:
  - .
ignoredBuiltDependencies:
  - sharp
  - unrs-resolver
```

---

## 3. Instalar dependencias

### Runtime

```bash
pnpm add @tanstack/react-query react-hook-form @hookform/resolvers zod \
  class-variance-authority clsx tailwind-merge lucide-react \
  @radix-ui/react-slot
```

Los Radix restantes (`dialog`, `dropdown-menu`, `popover`, `separator`, `tooltip`, `toast`) se instalan automáticamente con `shadcn add`.

`zustand` solo si se necesita estado global de cliente.
**No instalar** `next-auth` hasta que exista un backend que lo requiera.

### Desarrollo

```bash
pnpm add -D typescript @types/node @types/react @types/react-dom \
  eslint eslint-config-next eslint-config-prettier \
  eslint-plugin-simple-import-sort eslint-plugin-react-hooks eslint-plugin-jsx-a11y \
  prettier prettier-plugin-tailwindcss \
  husky lint-staged @commitlint/cli @commitlint/config-conventional \
  tailwindcss @tailwindcss/postcss tw-animate-css babel-plugin-react-compiler \
  vitest @vitejs/plugin-react jsdom vite-tsconfig-paths @vitest/coverage-v8 \
  @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Opcional para analizar el bundle: `pnpm add -D @next/bundle-analyzer` (nunca en `dependencies`).

---

## 4. Estructura de carpetas

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   ├── error.tsx
│   ├── not-found.tsx
│   ├── loading.tsx
│   ├── providers.tsx
│   └── globals.css
├── components/
│   ├── ui/                # shadcn
│   ├── shared/            # reutilizables entre features
│   ├── layouts/           # Navbar, Footer, Logo
│   └── examples/
├── features/
│   └── <feature>/
│       ├── components/
│       ├── hooks/
│       ├── lib/           # services + utils
│       ├── schemas.ts     # Zod
│       ├── types.ts
│       └── index.ts       # API pública
├── lib/
│   ├── api/
│   │   ├── api-client.ts
│   │   └── index.ts
│   ├── constants/index.ts
│   ├── validations/index.ts
│   ├── utils.ts
│   ├── env.ts
│   └── design-tokens.ts
├── hooks/
├── services/
├── store/
├── types/
└── test/setup.ts
```

Reglas:

- Capas: `UI → hooks → lib/services → api-client`.
- Una feature no importa de otra feature.
- Cada feature exporta solo lo necesario desde su `index.ts`.
- Route groups `(auth)`, `(dashboard)` no afectan la URL.

---

## 5. Archivos de configuración

Copiar desde el repo `observatory` y ajustar según se indica.

| Archivo                                   | Acción                                                       |
| ----------------------------------------- | ------------------------------------------------------------ |
| `tsconfig.json`                           | Mantener el generado por Next (strict, bundler, alias `@/*`) |
| `next.config.ts`                          | Copiar y quitar el `module.exports` duplicado                |
| `postcss.config.mjs`                      | Copiar                                                       |
| `components.json`                         | Copiar (style `new-york`, rsc, neutral, cssVariables)        |
| `eslint.config.mjs`                       | Copiar completo                                              |
| `.prettierrc.json`                        | Copiar                                                       |
| `.prettierignore`                         | Copiar                                                       |
| `.lintstagedrc.json`                      | Copiar                                                       |
| `.commitlintrc.json`                      | Copiar                                                       |
| `.vscode/extensions.json`                 | Copiar                                                       |
| `.vscode/settings.json`                   | Copiar                                                       |
| `src/app/globals.css`                     | Copiar (tokens de diseño completos)                          |
| `src/lib/utils.ts`                        | Copiar (`cn` con clsx + tailwind-merge)                      |
| `src/lib/env.ts`                          | Copiar y adaptar el schema Zod                               |
| `.env.example`                            | Copiar y adaptar                                             |
| `.github/**`                              | Copiar templates y workflow                                  |
| `.husky/{pre-commit,commit-msg,pre-push}` | Copiar y corregir (ver sección 9)                            |
| `.gitignore`                              | **Rehacer** (ver sección 10)                                 |

### `next.config.ts`

```ts
import type { NextConfig } from "next";

const apiUrl = process.env.API_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
	reactCompiler: true,
	async rewrites() {
		if (!apiUrl) {
			console.warn(
				"[next.config] API_URL is not set; the /api proxy is disabled. " +
					"Set API_URL in .env.local (see .env.example)."
			);
			return [];
		}

		return [
			{
				source: "/api/:path*",
				destination: `${apiUrl}/api/:path*/`,
			},
		];
	},
	images: {
		domains: ["lh3.googleusercontent.com"],
	},
};

export default nextConfig;
```

> El repo actual tiene además `module.exports = nextConfig;`, lo cual es redundante y puede romper en ESM. No replicarlo.

### `components.json`

```json
{
	"$schema": "https://ui.shadcn.com/schema.json",
	"style": "new-york",
	"rsc": true,
	"tsx": true,
	"tailwind": {
		"config": "",
		"css": "src/app/globals.css",
		"baseColor": "neutral",
		"cssVariables": true,
		"prefix": ""
	},
	"iconLibrary": "lucide",
	"aliases": {
		"components": "@/components",
		"utils": "@/lib/utils",
		"ui": "@/components/ui",
		"lib": "@/lib",
		"hooks": "@/hooks"
	},
	"registries": {}
}
```

### `.prettierrc.json`

```json
{
	"semi": true,
	"trailingComma": "es5",
	"singleQuote": false,
	"printWidth": 100,
	"tabWidth": 2,
	"useTabs": true,
	"arrowParens": "always",
	"endOfLine": "lf",
	"plugins": ["prettier-plugin-tailwindcss"]
}
```

### `.lintstagedrc.json`

```json
{
	"*.{ts,tsx}": ["eslint --fix --max-warnings=0", "prettier --write"],
	"*.{js,jsx}": ["eslint --fix --max-warnings=0", "prettier --write"],
	"*.{json,md,mdx,css,html,yml,yaml,scss}": ["prettier --write"]
}
```

### `.commitlintrc.json`

```json
{
	"extends": ["@commitlint/config-conventional"],
	"rules": {
		"type-enum": [
			2,
			"always",
			["feat", "fix", "refactor", "chore", "docs", "test", "perf", "build", "ci"]
		],
		"type-case": [2, "always", "lower-case"],
		"type-empty": [2, "never"],
		"subject-case": [2, "never", ["start-case", "pascal-case", "upper-case"]],
		"subject-empty": [2, "never"],
		"subject-full-stop": [2, "never", "."],
		"header-max-length": [2, "always", 100],
		"body-leading-blank": [2, "always"],
		"footer-leading-blank": [2, "always"]
	},
	"helpUrl": "https://github.com/conventional-changelog/commitlint/#what-is-commitlint"
}
```

---

## 6. shadcn/ui

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button card input label form dialog dropdown-menu \
  popover select separator skeleton textarea tooltip badge alert sonner
```

- Estilo `new-york`, base `neutral`, variables CSS activas.
- Usar `sonner` en lugar de `toast` (el `toast` de shadcn está deprecado).
- Mantener el patrón del repo: `forwardRef` + `cva` para componentes con variantes.
- Los componentes importan `cn` desde `@/lib/utils`.

---

## 7. Providers (obligatorio)

El repo actual usa React Query pero no tiene provider. El nuevo debe incluir `src/app/providers.tsx`:

```tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";

function makeQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60_000,
				retry: 1,
				refetchOnWindowFocus: false,
			},
		},
	});
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
	if (typeof window === "undefined") return makeQueryClient();
	if (!browserQueryClient) browserQueryClient = makeQueryClient();
	return browserQueryClient;
}

export function Providers({ children }: { children: React.ReactNode }) {
	const queryClient = getQueryClient();
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

Y envolver en `src/app/layout.tsx`:

```tsx
<body>
	<Providers>
		<Navbar />
		<main>{children}</main>
		<Footer />
	</Providers>
</body>
```

---

## 8. Variables de entorno

Crear `.env.example` (nunca commitear `.env.local`):

```bash
# Públicas
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_APP_NAME=<NombreApp>
NEXT_PUBLIC_APP_VERSION=0.1.0
NEXT_PUBLIC_ENV=development
NEXT_PUBLIC_DEBUG=false

# Server-only
API_URL=http://localhost:8000
LOG_LEVEL=info
```

Uso:

```bash
cp .env.example .env.local
```

Reglas:

- Validar con Zod en `src/lib/env.ts`.
- Nunca acceder a `process.env` fuera de ese archivo.
- Nunca prefijar secretos con `NEXT_PUBLIC_`.

---

## 9. Husky, commitlint y lint-staged

```bash
pnpm prepare
```

`.husky/pre-commit`:

```sh
echo "Running lint-staged..."
pnpm exec lint-staged
```

`.husky/commit-msg`:

```sh
echo "Validating commit message..."
pnpm exec commitlint --edit "$1"
```

`.husky/pre-push`:

```sh
echo "Running pre-push checks..."
pnpm type-check && pnpm test
```

> No usar `. "$(dirname -- "$0")/_/husky.sh"`: está deprecado y falla en Husky 10.

Permisos:

```bash
chmod +x .husky/pre-commit .husky/commit-msg .husky/pre-push
```

---

## 10. `.gitignore`

Rehacer el archivo **sin ignorar lockfiles**:

```gitignore
# Dependencies
node_modules

# Testing
coverage

# Next.js
.next
out
build
dist

# Misc
.DS_Store
*.pem
*.log

# Env
.env
.env*.local

# Vercel / Vercel
.vercel
.turbo

# TypeScript
*.tsbuildinfo
next-env.d.ts

# Generated
*.generated.*

# Editors
.idea
```

`pnpm-lock.yaml` debe quedar versionado.

---

## 11. CI (`\.github/workflows/pr-check.yml`)

Copiar el workflow y corregir:

- `pnpm/action-setup@v4` con `version: 10`
- `actions/setup-node@v4` con `node-version: 22` y `cache: pnpm`
- `pnpm install --frozen-lockfile`
- Jobs: `lint`, `type-check`, `test`, `build`, `format:check`

Ejemplo de un job:

```yaml
- uses: pnpm/action-setup@v4
  with:
    version: 10
- uses: actions/setup-node@v4
  with:
    node-version: 22
    cache: pnpm
- run: pnpm install --frozen-lockfile
- run: pnpm lint
```

> El repo actual usa pnpm 8 con lockfile 9.0, lo cual es incompatible. No replicarlo.

---

## 12. Testing con Vitest

`vitest.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [react(), tsconfigPaths()],
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./src/test/setup.ts"],
		css: true,
		coverage: {
			provider: "v8",
			reporter: ["text", "html"],
			exclude: ["node_modules/", ".next/", "src/test/"],
		},
	},
});
```

`src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Convención de tests: `*.test.ts(x)` junto al archivo o en `__tests__/`.

---

## 13. Scripts de `package.json`

```json
{
	"scripts": {
		"dev": "next dev",
		"build": "next build",
		"start": "next start",
		"lint": "eslint .",
		"lint:fix": "eslint . --fix",
		"type-check": "tsc --noEmit",
		"test": "vitest run",
		"test:watch": "vitest",
		"test:coverage": "vitest run --coverage",
		"format": "prettier --write .",
		"format:check": "prettier --check .",
		"analyze": "ANALYZE=true next build",
		"prepare": "husky"
	}
}
```

---

## 14. Autenticación (frontend-only)

Patrón recomendado: **cookies HttpOnly + proxy `/api`**.

- El backend hace login y responde con `Set-Cookie` (`HttpOnly; Secure; SameSite`).
- `refresh_token` se emite con `Path=/api/auth/`, así llega a `/api/auth/refresh/` y a
  `/api/auth/logout/`; el logout puede revocarlo sin enviarlo en el body.
- El navegador envía la cookie automáticamente.
- `api-client.ts` usa `credentials: "include"`.
- El frontend nunca lee ni guarda el token.
- La sesión se hidrata con `GET /auth/me` usando React Query.

Estructura de la feature:

```
src/features/auth/
├── components/{LoginForm,RegisterForm,InputField}.tsx
├── hooks/{useLoginUser,useRegisterUser,useSession}.ts
├── service/{sign_in,sign_up,logout,me}.ts
├── schemas/auth.ts
├── types.ts
└── index.ts
```

Reglas:

- Validación con Zod + `zodResolver` en React Hook Form.
- Servicios usan `apiClient`, no `fetch` directo.
- `middleware.ts` solo verifica presencia de cookie para redirigir; la validez la decide el backend.
- Si el backend está en otro dominio sin rewrite, se requiere CORS con credenciales y `SameSite=None; Secure`. Preferir el rewrite de `next.config.ts`.

No instalar `next-auth` hasta necesitar OAuth o sesión gestionada por Next (Auth.js v5).

---

## 15. Convenciones de código

- TypeScript estricto, sin `any` salvo justificación (`warn` en ESLint).
- Imports ordenados por `simple-import-sort`: side effects → react/next → externos → `@/` → padres → hermanos → estilos.
- Componentes de servidor por defecto; `"use client"` solo cuando se necesita estado, efectos o APIs del navegador.
- Nombres: `PascalCase` para componentes, `camelCase` para hooks/variables, `kebab-case` para archivos de UI de shadcn.
- Formularios: `react-hook-form` + `zodResolver` + componentes `Form` de shadcn.
- Data fetching: React Query en cliente; `fetch` con `next.revalidate/tags` en servidor.
- Accesibilidad: labels, `aria-*`, foco visible, navegación por teclado, contraste.

---

## 16. Flujo de Git y commits

Formato:

```
<type>: <descripción en español>
```

Tipos permitidos: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `perf`, `build`, `ci`.

Reglas: minúsculas, sin punto final, máximo 100 caracteres, commits atómicos.

Ejemplos:

```bash
feat: agregar formulario de inicio de sesión
fix: corregir redirección tras logout
refactor: simplificar servicio de usuarios
docs: actualizar guía de contribución
```

Flujo:

1. Actualizar `develop`.
2. Crear rama: `feature/<nombre>` o `fix/<nombre>`.
3. Commits atómicos.
4. Push y PR hacia `develop`.
5. CI verde + 1 approval.
6. Squash and merge.

Secuencia inicial sugerida:

```bash
chore: inicializar proyecto con next.js y pnpm
build: configurar typescript eslint prettier y tailwind
ci: agregar husky commitlint lint-staged y workflows
feat: agregar sistema de diseño y componentes shadcn
feat: agregar api client y manejo de variables de entorno
docs: agregar guías de arquitectura y contribución
```

---

## 17. Documentación a copiar

| Documento                          | Contenido                             |
| ---------------------------------- | ------------------------------------- |
| `README.md`                        | Quick start + enlaces                 |
| `ARCHITECTURE.md`                  | Arquitectura feature-first y capas    |
| `STRUCTURE.md`                     | Árbol de carpetas y responsabilidades |
| `CONTRIBUTING.md`                  | Convenciones, naming, PRs, commits    |
| `CODE_QUALITY.md`                  | Husky, commitlint, lint-staged        |
| `FEATURE_TEMPLATE.md`              | Plantilla para nuevas features        |
| `DESIGN_SYSTEM.md`                 | Tokens, tipografía, componentes       |
| `ACCESSIBILITY.md`                 | WCAG 2.2, teclado, contraste          |
| `git.md`                           | Formato de commits                    |
| `.github/CODE_REVIEW_GUIDE.md`     | Guía de review                        |
| `.github/pull_request_template.md` | Template de PR                        |
| `.github/ISSUE_TEMPLATE/*`         | Templates de issues                   |
| `.agents/skills/**`                | Skills de agentes IA                  |

---

## 18. Verificación final

```bash
pnpm install
pnpm lint
pnpm type-check
pnpm test
pnpm build

# Validar shadcn
pnpm dlx shadcn@latest add badge

# Validar hooks (debe pasar)
git add .
git commit -m "chore: inicializar proyecto"
```

Checklist:

- [ ] `pnpm-lock.yaml` versionado
- [ ] `.env.local` ignorado
- [ ] `QueryClientProvider` montado en `layout.tsx`
- [ ] `pnpm lint` sin errores
- [ ] `pnpm type-check` sin errores
- [ ] `pnpm test` pasa
- [ ] `pnpm build` exitoso
- [ ] commitlint bloquea mensajes inválidos
- [ ] lint-staged formatea al commitear
- [ ] CI verde en el PR

---

## 19. Errores del repo actual que NO se deben replicar

1. `.gitignore` ignora `pnpm-lock.yaml` y existen dos lockfiles a la vez.
2. `next.config.ts` exporta con `export default` y además `module.exports`.
3. Jest declarado sin configuración (`pnpm test` no funciona).
4. React Query usado sin `QueryClientProvider`.
5. Dependencias sin uso: `next-auth`, `zustand`, `@next/bundle-analyzer` (y el analyzer como dependencia de producción).
6. `pre-push` con `husky.sh` deprecado (falla en Husky 10).
7. CI con pnpm 8 y lockfile 9.0.
8. README referencia `components/primitives` (ya migrado a `ui/`) y `ENV_SETUP.md` inexistente.
9. Documentación desactualizada respecto a la estructura real.

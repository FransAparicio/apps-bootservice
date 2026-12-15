<div align="center">

<img src="./public/images/bootservice-logo.webp" width="104" alt="BootService" />

# BootService ERP · Panel Administrativo

**Frontend administrativo premium para la gestión de personas, empresas, sucursales y usuarios.**

<p>
  <img src="https://img.shields.io/badge/Vue_3-41B883?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Vite_8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/TypeScript_6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Pinia_4-FFD859?style=for-the-badge&logo=pinia&logoColor=black" alt="Pinia" />
</p>

<p>
  <img src="https://img.shields.io/badge/NestJS_12-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Axios_1-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Lucide-EF4444?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide" />
</p>

<p>
  <img src="https://img.shields.io/badge/Vue_Router_5-41B883?style=for-the-badge" alt="Vue Router" />
  <img src="https://img.shields.io/badge/SweetAlert2-FF6E6E?style=for-the-badge" alt="SweetAlert2" />
  <img src="https://img.shields.io/badge/TypeORM_1-FE0803?style=for-the-badge&logo=typeorm&logoColor=white" alt="TypeORM" />
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
  <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
</p>

</div>

---

## Descripción general

**BootService ERP** es una plataforma de administración empresarial construida como monorepositorio. Este paquete (`apps/admin`) contiene el panel administrativo: una SPA desarrollada con **Vue 3**, **TypeScript** y **Tailwind CSS 4**, conectada por REST a una API **NestJS** con **PostgreSQL**.

El panel consume los módulos de **Personas**, **Empresas** y **Sucursales**, con operaciones de listado, búsqueda, filtrado, paginación, alta, edición, desactivación lógica y reactivación independiente por módulo. La interfaz incorpora un sistema de diseño propio con tarjetas premium, selects personalizados, modales, skeletons de carga, alertas y diseño responsive.

> 🎨 Interfaz en español, pensada para operación administrativa real: jerarquía visual clara, estados vacíos cuidados, feedback inmediato y navegación consistente en escritorio y móvil.

---

## Características principales

- **Dashboard ejecutivo** con indicadores de personas, empresas, sucursales y usuarios, estado de la API, accesos rápidos y actividad reciente.
- **CRUD completo** de personas naturales y jurídicas.
- **CRUD completo** de empresas con datos corporativos y fiscales.
- **CRUD completo** de sucursales asociadas a una empresa.
- **CRUD completo** de usuarios con credenciales, cambio de contraseña y estado de cuenta.
- **Vistas de detalle ("Ver")** para cada módulo, con tarjeta de presentación limpia, datos de contacto y acciones rápidas.
- **Ficha de empresa con sucursales** y **exportación de kardex a PDF** (empresa + listado de sucursales) desde el detalle.
- **Búsqueda y filtros** por texto, estado, tipo de persona y empresa, con búsqueda en vivo (debounce) mientras se escribe.
- **Paginación numerada** con indicador de registros mostrados.
- **Selects premium personalizados**: panel flotante, iconos, check de selección, navegación por teclado y cierre al hacer clic fuera.
- **Modales accesibles** con validación en cliente y estados de guardado.
- **Confirmaciones y alertas** con SweetAlert2 tematizado.
- **Skeletons de carga** y estados vacíos con acciones sugeridas.
- **Diseño responsive**: tabla en escritorio y tarjetas en móvil.
- **Enlaces profundos**: filtros por empresa o búsqueda compartibles mediante query params.
- **Sistema de diseño** con tokens de color, tipografía, sombras y animaciones.

---

## Tecnologías utilizadas

### Frontend

<table>
  <thead>
    <tr>
      <th align="center">Logo</th>
      <th align="left">Tecnología</th>
      <th align="left">Versión</th>
      <th align="left">Uso en el proyecto</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vuedotjs/41B883" width="26" height="26" alt="Vue.js" /></td>
      <td><strong>Vue 3</strong></td>
      <td><code>^3.5.46</code></td>
      <td>Framework de interfaz con Composition API y <code>&lt;script setup&gt;</code>.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://router.vuejs.org/logo.svg" width="26" height="26" alt="Vue Router" /></td>
      <td><strong>Vue Router</strong></td>
      <td><code>^5.7.1</code></td>
      <td>Enrutamiento SPA, layout anidado, títulos de página y query params.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/pinia/FFD859" width="26" height="26" alt="Pinia" /></td>
      <td><strong>Pinia</strong></td>
      <td><code>^4.1.0</code></td>
      <td>Estado global de personas, empresas, sucursales y usuarios.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/axios/5A29E4" width="26" height="26" alt="Axios" /></td>
      <td><strong>Axios</strong></td>
      <td><code>^1.22.0</code></td>
      <td>Cliente HTTP con URL base, timeout y manejo unificado de errores.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://sweetalert2.github.io/images/SweetAlert2.png" width="26" height="26" alt="SweetAlert2" /></td>
      <td><strong>SweetAlert2</strong></td>
      <td><code>^11.26.26</code></td>
      <td>Diálogos de confirmación, éxito y error con tema personalizado.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/lucide/F56565" width="26" height="26" alt="Lucide" /></td>
      <td><strong>Lucide Vue Next</strong></td>
      <td><code>^1.0.0</code></td>
      <td>Iconografía vectorial consistente en toda la interfaz.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vite/646CFF" width="26" height="26" alt="Vite" /></td>
      <td><strong>Vite</strong></td>
      <td><code>^8.4.0</code></td>
      <td>Servidor de desarrollo, HMR y empaquetado de producción.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" height="26" alt="TypeScript" /></td>
      <td><strong>TypeScript</strong></td>
      <td><code>~6.0.3</code></td>
      <td>Tipado estático de componentes, stores, servicios y modelos.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/tailwindcss/06B6D4" width="26" height="26" alt="Tailwind CSS" /></td>
      <td><strong>Tailwind CSS</strong></td>
      <td><code>^4.3.5</code></td>
      <td>Sistema de utilidades, tokens de diseño y estilos responsive.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/tailwindcss/38BDF8" width="26" height="26" alt="Tailwind CSS Vite" /></td>
      <td><strong>@tailwindcss/vite</strong></td>
      <td><code>^4.3.5</code></td>
      <td>Integración oficial de Tailwind CSS 4 con Vite.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vuedotjs/42B883" width="26" height="26" alt="Vue Plugin" /></td>
      <td><strong>@vitejs/plugin-vue</strong></td>
      <td><code>^6.0.11</code></td>
      <td>Compilación de componentes <code>.vue</code> en Vite.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" height="26" alt="vue-tsc" /></td>
      <td><strong>vue-tsc</strong></td>
      <td><code>^3.3.14</code></td>
      <td>Verificación de tipos en plantillas y componentes Vue.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vuedotjs/35495E" width="26" height="26" alt="Vue TSConfig" /></td>
      <td><strong>@vue/tsconfig</strong></td>
      <td><code>^0.9.1</code></td>
      <td>Configuración base de TypeScript para proyectos Vue.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vite/646CFF" width="26" height="26" alt="Vite DevTools" /></td>
      <td><strong>@vitejs/devtools</strong></td>
      <td><code>^0.8.3</code></td>
      <td>Panel de inspección del entorno de desarrollo.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vite/41B883" width="26" height="26" alt="Vite DevTools Rolldown" /></td>
      <td><strong>@vitejs/devtools-rolldown</strong></td>
      <td><code>^0.8.3</code></td>
      <td>Integración de las DevTools con el empaquetador Rolldown.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vite/FF7E33" width="26" height="26" alt="Vite DevTools Vite" /></td>
      <td><strong>@vitejs/devtools-vite</strong></td>
      <td><code>^0.8.3</code></td>
      <td>Puente entre las DevTools y el servidor de Vite.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" width="26" height="26" alt="Node.js" /></td>
      <td><strong>@types/node</strong></td>
      <td><code>^26.6.6</code></td>
      <td>Tipos de Node.js para la configuración de Vite.</td>
    </tr>
  </tbody>
</table>

### Backend integrado (API)

<table>
  <thead>
    <tr>
      <th align="center">Logo</th>
      <th align="left">Tecnología</th>
      <th align="left">Versión</th>
      <th align="left">Uso en el proyecto</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" height="26" alt="NestJS" /></td>
      <td><strong>NestJS</strong></td>
      <td><code>^12.0.1</code></td>
      <td>API REST modular con validación, Swagger y prefijo global <code>/api/v1</code>.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/typeorm/FE0803" width="26" height="26" alt="TypeORM" /></td>
      <td><strong>TypeORM</strong></td>
      <td><code>^1.1.4</code></td>
      <td>Entidades, repositorios, relaciones y filtros de base de datos.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/postgresql/4169E1" width="26" height="26" alt="PostgreSQL" /></td>
      <td><strong>PostgreSQL</strong></td>
      <td><code>pg ^8.23.1</code></td>
      <td>Base de datos relacional del sistema.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/swagger/85EA2D" width="26" height="26" alt="Swagger" /></td>
      <td><strong>Swagger / OpenAPI</strong></td>
      <td><code>^12.1.3</code></td>
      <td>Documentación interactiva disponible en <code>/docs</code>.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" height="26" alt="NestJS Validation" /></td>
      <td><strong>class-validator + class-transformer</strong></td>
      <td><code>^0.15.1 / ^0.5.1</code></td>
      <td>Validación, transformación y normalización de DTOs.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/vitest/6E9F18" width="26" height="26" alt="Vitest" /></td>
      <td><strong>Vitest + Supertest</strong></td>
      <td><code>^4.1.2 / ^7.0.0</code></td>
      <td>Pruebas unitarias, de integración y e2e del backend.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" width="26" height="26" alt="Node.js" /></td>
      <td><strong>Node.js</strong></td>
      <td><code>&gt;= 20</code></td>
      <td>Entorno de ejecución del frontend y del backend.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/pnpm/F69220" width="26" height="26" alt="pnpm" /></td>
      <td><strong>pnpm</strong></td>
      <td>Workspace</td>
      <td>Gestión de dependencias del monorepositorio.</td>
    </tr>
  </tbody>
</table>

### Herramientas de soporte y calidad

<table>
  <thead>
    <tr>
      <th align="center">Logo</th>
      <th align="left">Herramienta</th>
      <th align="left">Versión</th>
      <th align="left">Uso en el proyecto</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" height="26" alt="NestJS CLI" /></td>
      <td><strong>@nestjs/cli</strong></td>
      <td><code>^12.0.0</code></td>
      <td>Generación de código, compilación y ejecución de la API.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/dotenv/ECD53F" width="26" height="26" alt="dotenv" /></td>
      <td><strong>dotenv</strong></td>
      <td><code>^18.0.10</code></td>
      <td>Carga de variables de entorno de la API.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/reactivex/B7178C" width="26" height="26" alt="RxJS" /></td>
      <td><strong>RxJS</strong></td>
      <td><code>^7.8.1</code></td>
      <td>Programación reactiva sobre la que se apoya NestJS.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" height="26" alt="reflect-metadata" /></td>
      <td><strong>reflect-metadata</strong></td>
      <td><code>^0.2.2</code></td>
      <td>Metadatos de decoradores requeridos por TypeORM y NestJS.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/esbuild/FFCF00" width="26" height="26" alt="tsx" /></td>
      <td><strong>tsx</strong></td>
      <td><code>^4.23.16</code></td>
      <td>Ejecución de TypeScript para los comandos de migración.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/oxc/00A3A3" width="26" height="26" alt="oxlint" /></td>
      <td><strong>oxlint + oxlint-tsgolint</strong></td>
      <td><code>^1.58.0 / ^7.0.2001</code></td>
      <td>Linter rápido y con tipado para el código del backend.</td>
    </tr>
    <tr>
      <td align="center"><img src="https://cdn.simpleicons.org/prettier/F7B93E" width="26" height="26" alt="Prettier" /></td>
      <td><strong>Prettier</strong></td>
      <td><code>^3.4.2</code></td>
      <td>Formateo uniforme de los archivos del backend.</td>
    </tr>
  </tbody>
</table>

> `reflect-metadata` y `tsx` no publican un logotipo propio en Simple Icons; se usa el icono oficial de TypeScript y de esbuild —tecnologías de las que dependen— para mantener la coherencia visual.

```mermaid
flowchart LR
    U[Navegador] -->|SPA| V["Vue 3 + Vite"]
    V -->|Axios · REST/JSON| N["NestJS · /api/v1"]
    N -->|TypeORM| P[(PostgreSQL)]
    N -.->|Swagger| D["/docs"]
```

---

## Estructura del proyecto

```text
bootservice/
├── apps/
│   ├── admin/                        # Panel administrativo (este paquete)
│   │   ├── public/
│   │   │   └── images/
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   │   ├── BaseInput.vue
│   │   │   │   │   ├── BasePasswordInput.vue
│   │   │   │   │   ├── BaseSelect.vue
│   │   │   │   │   ├── DetailCard.vue
│   │   │   │   │   ├── DetailLine.vue
│   │   │   │   │   ├── DetailModal.vue
│   │   │   │   │   ├── DetailPill.vue
│   │   │   │   │   ├── PaginationBar.vue
│   │   │   │   │   ├── StatCard.vue
│   │   │   │   │   └── StatusBadge.vue
│   │   │   │   ├── PersonDetailModal.vue
│   │   │   │   ├── CompanyDetailModal.vue
│   │   │   │   ├── BranchDetailModal.vue
│   │   │   │   ├── UserDetailModal.vue
│   │   │   │   ├── PersonFormModal.vue
│   │   │   │   ├── CompanyFormModal.vue
│   │   │   │   ├── BranchFormModal.vue
│   │   │   │   ├── UserFormModal.vue
│   │   │   │   └── UserPasswordModal.vue
│   │   │   ├── layouts/
│   │   │   │   └── AdminLayout.vue
│   │   │   ├── router/
│   │   │   │   └── index.ts
│   │   │   ├── services/
│   │   │   │   ├── api.ts
│   │   │   │   └── errors.ts
│   │   │   ├── stores/
│   │   │   │   ├── persons.ts
│   │   │   │   ├── companies.ts
│   │   │   │   ├── branches.ts
│   │   │   │   └── users.ts
│   │   │   ├── types/
│   │   │   │   ├── person.ts
│   │   │   │   ├── company.ts
│   │   │   │   ├── branch.ts
│   │   │   │   ├── user.ts
│   │   │   │   └── ui.ts
│   │   │   ├── utils/
│   │   │   │   ├── companyKardex.ts
│   │   │   │   ├── debounce.ts
│   │   │   │   └── format.ts
│   │   │   ├── views/
│   │   │   │   ├── DashboardView.vue
│   │   │   │   ├── PersonsView.vue
│   │   │   │   ├── CompaniesView.vue
│   │   │   │   ├── BranchesView.vue
│   │   │   │   └── UsersView.vue
│   │   │   ├── App.vue
│   │   │   ├── main.ts
│   │   │   └── style.css
│   │   ├── index.html
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── api/                          # API NestJS
│       └── src/modules/
│           ├── persons/
│           └── organization/
│               ├── companies/
│               └── branches/
├── package.json
└── pnpm-workspace.yaml
```

---

## Requisitos

- **Node.js** `^20.19.0` o `>=22.12.0` (requisito de Vite 8).
- **pnpm** como gestor recomendado del monorepositorio (también funciona con npm).
- **API NestJS** en ejecución.
- **PostgreSQL** accesible por la API.

---

## Instalación

Desde la raíz del monorepositorio:

```bash
pnpm install
```

Desde este paquete:

```bash
cd apps/admin
pnpm install
```

---

## Variables de entorno

Crea el archivo `.env` dentro de `apps/admin`:

```dotenv
VITE_API_URL=http://localhost:3000/api/v1
```

Notas:

- La URL debe incluir el prefijo global de la API: `/api/v1`.
- Solo se exponen al navegador las variables con prefijo `VITE_`.
- Si `VITE_API_URL` no está definida, el cliente usa `http://localhost:3000/api/v1` como valor por defecto (`src/services/api.ts`).
- Después de modificar el archivo `.env`, reinicia el servidor de desarrollo.

### CORS

El frontend llama directamente a la API, por lo que NestJS debe permitir el origen del panel. La configuración actual del backend autoriza:

```text
http://localhost:5173
http://localhost:5174
```

Si accedes desde otro puerto o desde la IP de tu red local (por ejemplo `http://192.168.0.10:5173`), agrega ese origen en `apps/api/src/main.ts`:

```ts
app.enableCors({
    origin: ['http://localhost:5173', 'http://192.168.0.10:5173'],
    credentials: true,
});
```

---

## Ejecución en desarrollo

**Terminal 1 · Backend**

```bash
cd apps/api
pnpm start:dev
```

**Terminal 2 · Frontend**

Desde la raíz:

```bash
pnpm --filter admin dev
```

O desde `apps/admin`:

```bash
pnpm dev
```

Abrir:

```text
http://localhost:5173
```

Documentación de la API:

```text
http://localhost:3000/docs
```

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `pnpm dev` | Inicia Vite con HMR en el puerto `5173`. |
| `pnpm build` | Verifica tipos con `vue-tsc` y compila a `dist/`. |
| `pnpm preview` | Sirve localmente el build de producción. |

---

## Rutas del panel

| Ruta | Vista | Descripción |
|---|---|---|
| `/` | — | Redirige a `/dashboard`. |
| `/dashboard` | `DashboardView` | Resumen general y accesos rápidos. |
| `/persons` | `PersonsView` | Gestión de personas naturales y jurídicas. |
| `/companies` | `CompaniesView` | Gestión de empresas y datos fiscales. |
| `/branches` | `BranchesView` | Gestión de sucursales por empresa. |
| `/users` | `UsersView` | Gestión de cuentas, credenciales y accesos. |

### Enlaces profundos

- `/companies?search=BootService` → precarga la búsqueda de empresas.
- `/branches?companyId=<uuid>` → filtra las sucursales de una empresa.

---

## Endpoints consumidos

La URL base configurada es `http://localhost:3000/api/v1`.

### Personas

| Método | Endpoint | Uso en el panel |
|---|---|---|
| `GET` | `/persons` | Listado paginado con filtros. |
| `GET` | `/persons/:id` | Detalle de una persona. |
| `POST` | `/persons` | Registrar persona. |
| `PUT` | `/persons/:id` | Modificar persona. |
| `PATCH` | `/persons/:id/activate` | Reactivar persona. |
| `PATCH` | `/persons/:id/deactivate` | Desactivación lógica. |

Parámetros de consulta: `page`, `limit`, `search`, `personType`, `isActive`.

### Empresas

| Método | Endpoint | Uso en el panel |
|---|---|---|
| `GET` | `/companies` | Listado paginado con filtros. |
| `GET` | `/companies/:id` | Detalle de una empresa. |
| `POST` | `/companies` | Registrar empresa. |
| `PUT` | `/companies/:id` | Modificar empresa. |
| `PATCH` | `/companies/:id/activate` | Reactivar empresa. |
| `PATCH` | `/companies/:id/deactivate` | Desactivación lógica. |

Parámetros de consulta: `page`, `limit`, `search`, `isActive`.

### Sucursales

| Método | Endpoint | Uso en el panel |
|---|---|---|
| `GET` | `/branches` | Listado paginado con filtros. |
| `GET` | `/branches/:id` | Detalle de una sucursal. |
| `POST` | `/branches` | Registrar sucursal. |
| `PUT` | `/branches/:id` | Modificar sucursal. |
| `PATCH` | `/branches/:id/activate` | Reactivar sucursal. |
| `PATCH` | `/branches/:id/deactivate` | Desactivación lógica. |

Parámetros de consulta: `page`, `limit`, `search`, `companyId`, `isActive`.

### Usuarios

| Método | Endpoint | Uso en el panel |
|---|---|---|
| `GET` | `/users` | Listado paginado con búsqueda y estado. |
| `GET` | `/users/:id` | Detalle de un usuario. |
| `POST` | `/users` | Registrar usuario con contraseña. |
| `PUT` | `/users/:id` | Modificar correo y nombre de usuario. |
| `PATCH` | `/users/:id/password` | Cambiar la contraseña. |
| `PATCH` | `/users/:id/activate` | Reactivar usuario. |
| `PATCH` | `/users/:id/deactivate` | Desactivación lógica. |

Parámetros de consulta: `page`, `limit`, `search`, `isActive`.

### Formato de listado esperado

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 5
}
```

---

## Modelos principales

### Persona

```ts
interface Person {
    id: string;
    personType: 'NATURAL' | 'LEGAL';
    firstName: string | null;
    lastName: string | null;
    businessName: string | null;
    documentType: 'CI' | 'NIT' | 'PASSPORT' | 'OTHER' | null;
    documentNumber: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
```

### Empresa

```ts
interface Company {
    id: string;
    code: string;
    legalName: string;
    tradeName: string | null;
    taxId: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
```

### Sucursal

```ts
interface Branch {
    id: string;
    companyId: string;
    company?: Company;
    code: string;
    name: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
```

### Usuario

```ts
interface User {
    id: string;
    email: string;
    username: string | null;
    isActive: boolean;
    emailVerifiedAt: string | null;
    lastLoginAt: string | null;
    createdAt: string;
    updatedAt: string;
}
```

---

## Sistema de diseño

El panel utiliza un sistema de diseño centralizado en `src/style.css` sobre Tailwind CSS 4.

- **Paleta corporativa:** verde bosque (`brand-50` a `brand-950`) y dorado institucional (`gold-*`).
- **Superficies:** tarjetas con bordes suaves, sombras multicapa y gradientes sutiles.
- **Tipografía:** *Plus Jakarta Sans* e *Inter* (Google Fonts, con fallback a `system-ui`).
- **Componentes reutilizables:** botones, badges, inputs, selects, paginación, skeletons y tablas.
- **Selects personalizados:** `BaseSelect.vue` implementa un listbox con teclado, iconos y panel flotante mediante `Teleport`.
- **Feedback:** alertas SweetAlert2 tematizadas y animaciones de entrada respetando `prefers-reduced-motion`.
- **Responsive:** tablas en escritorio y tarjetas apiladas en móvil.

### Componentes UI

| Componente | Función |
|---|---|
| `BaseInput.vue` | Input con label, icono, hint y estado de error. |
| `BasePasswordInput.vue` | Input de contraseña con visibilidad alternable. |
| `BaseSelect.vue` | Select personalizado accesible con navegación por teclado. |
| `PaginationBar.vue` | Paginación numerada reutilizable. |
| `StatCard.vue` | Tarjeta de indicador con icono, badge y acento de color. |
| `StatusBadge.vue` | Píldoras de estado consistentes. |

---

## Manejo de errores

- Los errores de red y validación se normalizan en `src/services/errors.ts`.
- Si la API no responde, se muestra un mensaje claro en lugar del error técnico.
- Los stores de Pinia exponen `loading` y `error` para cada módulo.
- Las operaciones exitosas y fallidas se notifican con SweetAlert2.

---

## Verificación y compilación

```bash
pnpm build
```

El comando ejecuta:

1. `vue-tsc -b` → verificación de tipos.
2. `vite build` → compilación optimizada en `dist/`.

Para revisar el resultado de producción:

```bash
pnpm preview
```

---

## Limitaciones actuales

1. **Sin autenticación ni RBAC:** el panel es una base administrativa sin login.
2. **Selector de empresas:** carga hasta 100 empresas (límite máximo de la API). Para volúmenes mayores se recomienda búsqueda remota.
3. **Documentación viva:** las versiones indicadas corresponden a las dependencias declaradas en `apps/admin/package.json` y `apps/api/package.json`.

---

## Licencia

Proyecto privado de uso interno. Todos los derechos reservados © BootService · Innovación Tecnológica.

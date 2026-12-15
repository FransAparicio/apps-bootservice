<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="110" alt="NestJS" />
</p>

<h1 align="center">BootService API</h1>

<p align="center">
  API REST modular para la gestión de personas, empresas, sucursales y usuarios.<br />
  Construida con <strong>NestJS 12</strong>, <strong>TypeORM 1</strong> y <strong>PostgreSQL</strong>, con validación,
  documentación Swagger, migraciones versionadas y pruebas automatizadas.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS_12-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript_6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js_22+-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/TypeORM_1.1-FE0803?style=for-the-badge&logo=typeorm&logoColor=white" alt="TypeORM" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
  <img src="https://img.shields.io/badge/pnpm_12-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/Vitest_4-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
</p>

---

## 📋 Descripción

**BootService API** es el backend del sistema empresarial BootService. Expone una API REST
versionada (`/api/v1`) para administrar los datos maestros de la organización:

- **Personas** naturales y jurídicas.
- **Empresas** con identificación tributaria.
- **Sucursales** asociadas a cada empresa.
- **Usuarios** con credenciales y estado de cuenta.

El proyecto sigue una arquitectura modular de NestJS, usa **ESM** (`"type": "module"`),
persistencia con **TypeORM + PostgreSQL**, y mantiene la base de datos bajo control de
**migraciones** (nunca `synchronize`).

- **API:** `http://localhost:3000/api/v1`
- **Swagger UI:** `http://localhost:3000/docs`

---

## 🧰 Tecnologías utilizadas

> Los iconos provienen de [Simple Icons](https://simpleicons.org/) e [img.shields.io](https://shields.io/).

### Stack principal

| | Tecnología | Versión | Rol en el proyecto |
| :---: | --- | --- | --- |
| <img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" alt="NestJS" /> | **NestJS** (`@nestjs/core`, `common`, `platform-express`) | 12.x | Framework modular: controladores, servicios, inyección de dependencias y pipes. |
| <img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" alt="TypeScript" /> | **TypeScript** | 6.x | Lenguaje tipado, decoradores y compilación a ESM. |
| <img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" width="26" alt="Node.js" /> | **Node.js** | 22+ (probado en 26) | Entorno de ejecución. |
| <img src="https://cdn.simpleicons.org/typeorm/FE0803" width="26" alt="TypeORM" /> | **TypeORM** | 1.1.x | ORM, entidades, repositorios y migraciones. |
| <img src="https://cdn.simpleicons.org/postgresql/4169E1" width="26" alt="PostgreSQL" /> | **PostgreSQL** + **`pg`** | 14+ / 8.23 | Base de datos relacional. |
| <img src="https://cdn.simpleicons.org/swagger/85EA2D" width="26" alt="Swagger" /> | **`@nestjs/swagger`** | 12.x | Documentación OpenAPI y Swagger UI en `/docs`. |
| <img src="https://cdn.simpleicons.org/express/000000" width="26" alt="Express" /> | **Express** (`@nestjs/platform-express`) | 5.x | Adaptador HTTP subyacente. |
| <img src="https://cdn.simpleicons.org/reactivex/B7178C" width="26" alt="RxJS" /> | **RxJS** | 7.x | Programación reactiva usada por Nest. |
| <img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" alt="NestJS Config" /> | **`@nestjs/config`** + **`dotenv`** | 12.x / 18.x | Configuración por variables de entorno. |
| <img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" alt="class-validator" /> | **`class-validator`** + **`class-transformer`** | 0.15 / 0.5 | Validación y transformación de DTOs. |
| <img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" alt="bcryptjs" /> | **`bcryptjs`** | 3.x | Hash de contraseñas con bcrypt (12 rondas). |
| <img src="https://cdn.simpleicons.org/typescript/3178C6" width="26" alt="reflect-metadata" /> | **`reflect-metadata`** | 0.2.x | Metadatos requeridos por decoradores. |

### Herramientas de desarrollo

| | Herramienta | Versión | Rol en el proyecto |
| :---: | --- | --- | --- |
| <img src="https://cdn.simpleicons.org/pnpm/F69220" width="26" alt="pnpm" /> | **pnpm** (workspace) | 12.x | Gestor de paquetes del monorepo. |
| <img src="https://cdn.simpleicons.org/vitest/6E9F18" width="26" alt="Vitest" /> | **Vitest** + **`@vitest/coverage-v8`** | 4.x | Pruebas unitarias y cobertura. |
| <img src="https://cdn.simpleicons.org/vitest/6E9F18" width="26" alt="supertest" /> | **Supertest** | 7.x | Pruebas e2e sobre HTTP. |
| <img src="https://cdn.simpleicons.org/nodedotjs/5FA04E" width="26" alt="tsx" /> | **tsx** | 4.x | Ejecuta el CLI de TypeORM con TypeScript/ESM. |
| <img src="https://cdn.simpleicons.org/oxc/000000" width="26" alt="Oxlint" /> | **Oxlint** + **`oxlint-tsgolint`** | 1.58 | Linter rápido con tipado. |
| <img src="https://cdn.simpleicons.org/prettier/F7B93E" width="26" alt="Prettier" /> | **Prettier** | 3.x | Formato de código. |
| <img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" alt="Nest CLI" /> | **`@nestjs/cli`** + **`@nestjs/schematics`** | 12.x | Compilación, generación y ejecución (`nest`). |
| <img src="https://cdn.simpleicons.org/nestjs/E0234E" width="26" alt="Mau" /> | **`@nestjs/mau`** | 0.2.x | Despliegue opcional en AWS. |

---

## ✅ Funcionalidades integradas

### Gestión de personas
- CRUD completo de **personas naturales y jurídicas**.
- Tipo de persona (`NATURAL` / `LEGAL`) y tipo de documento (`CI`, `NIT`, `PASSPORT`, `OTHER`).
- Reglas de negocio: natural requiere nombres y apellidos; jurídica requiere razón social;
  tipo y número de documento deben enviarse juntos.
- Validaciones a nivel de base de datos con `CHECK` constraints.
- **Borrado lógico** (`is_active = false`), conservando el historial.
- **Activación y desactivación independientes** mediante `PATCH /:id/activate` y
  `PATCH /:id/deactivate`.

### Gestión de empresas
- CRUD completo de **empresas**.
- **Código único** (`uq_companies_code`).
- **Identificación tributaria única** mediante índice parcial
  (`uq_companies_tax_id` solo aplica cuando `tax_id` no es nulo).
- Normalización automática: código en mayúsculas, textos sin espacios sobrantes y email en minúsculas.
- **Borrado lógico** y **reactivación** independiente.

### Gestión de sucursales
- CRUD completo de **sucursales** asociadas a una empresa.
- **Código único por empresa** (`uq_branches_company_code`).
- Validación de que la empresa exista antes de crear o mover una sucursal.
- Las respuestas incluyen los datos de la empresa asociada.
- **Borrado lógico** y **reactivación** independiente.

### Gestión de usuarios
- CRUD completo de **usuarios** con correo único (`uq_users_email`) y nombre de usuario
  opcional único (`uq_users_username`, índice único parcial).
- Contraseñas cifradas con **bcrypt** (12 rondas) y nunca expuestas en las respuestas
  (`password_hash` usa `select: false`).
- **Cambio de contraseña** mediante `PATCH /users/:id/password`, validando el límite de 72 bytes de bcrypt.
- Normalización de correo y nombre de usuario a minúsculas, con validación de formato.
- **Borrado lógico** y **reactivación** independiente.
- Registro interno (`createInternal`) y registro de cliente (`registerCustomer`).
- Validaciones a nivel de base de datos: check `chk_users_email` e índices únicos.

### Características transversales
- **Paginación** (`page`, `limit`) y **búsqueda insensible a mayúsculas** (`ILIKE`) en todos los listados.
- **Filtros** por estado (`isActive`) y por empresa (`companyId`).
- **Activación independiente por módulo**: cada recurso expone `PATCH /:id/activate` y
  `PATCH /:id/deactivate`; reactivar una empresa no reactiva sus sucursales.
- **Validación global** con `ValidationPipe`: `whitelist`, `forbidNonWhitelisted` y `transform`.
- **Manejo consistente de errores**: `400 Bad Request`, `404 Not Found`, `409 Conflict`.
- **Migraciones versionadas** con TypeORM (sin `synchronize`).
- **Swagger/OpenAPI** con ejemplos, esquemas y respuestas documentadas.
- **CORS** habilitado para los clientes locales (`localhost:5173` y `localhost:5174`).
- **Configuración por entorno** mediante `.env`.
- **Pruebas unitarias** de servicios y **prueba e2e** de la aplicación.
- **Lint** con Oxlint y **formato** con Prettier.

---

## 🧱 Estructura del proyecto

```text
apps/api/
├── src/
│   ├── main.ts                     # Bootstrap: prefijo, CORS, validación y Swagger
│   ├── app.module.ts               # Módulo raíz
│   ├── app.controller.ts           # Endpoint de bienvenida
│   ├── app.service.ts
│   ├── database/
│   │   ├── data-source.ts          # Configuración de TypeORM (entidades y migraciones)
│   │   └── migrations/             # Migraciones versionadas
│   └── modules/
│       ├── identity/
│       │   └── users/              # Usuarios (entidad, DTOs, servicio, controlador)
│       ├── persons/                # Personas (entidad, DTOs, servicio, controlador)
│       └── organization/
│           ├── companies/          # Empresas
│           └── branches/           # Sucursales
├── test/                           # Prueba e2e
├── .env.example
└── package.json
```

Cada módulo sigue el mismo patrón:

```text
modules/<modulo>/
├── entities/<entidad>.entity.ts
├── dto/create-*.dto.ts
├── dto/update-*.dto.ts
├── dto/find-*-query.dto.ts
├── dto/paginated-*.dto.ts
├── <modulo>.service.ts
├── <modulo>.controller.ts
├── <modulo>.module.ts
└── <modulo>.service.spec.ts
```

---

## 📡 Endpoints de la API

Todos los recursos cuelgan del prefijo **`/api/v1`**.

### Bienvenida

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1` | Devuelve `Hello World!`, mensaje de bienvenida de la API |

### Personas

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/persons` | Crea una persona natural o jurídica |
| `GET` | `/persons` | Lista con paginación y filtros |
| `GET` | `/persons/:id` | Obtiene una persona por UUID |
| `PUT` | `/persons/:id` | Actualiza una persona |
| `PATCH` | `/persons/:id/activate` | Activa una persona desactivada |
| `PATCH` | `/persons/:id/deactivate` | Desactiva una persona (borrado lógico) |

Filtros: `search`, `personType`, `isActive`, `page`, `limit`.

### Empresas

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/companies` | Registra una empresa |
| `GET` | `/companies` | Lista con paginación y filtros |
| `GET` | `/companies/:id` | Obtiene una empresa por UUID |
| `PUT` | `/companies/:id` | Actualiza una empresa |
| `PATCH` | `/companies/:id/activate` | Activa una empresa desactivada |
| `PATCH` | `/companies/:id/deactivate` | Desactiva una empresa (borrado lógico) |

Filtros: `search`, `isActive`, `page`, `limit`.

### Sucursales

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/branches` | Registra una sucursal de una empresa |
| `GET` | `/branches` | Lista con paginación y filtros |
| `GET` | `/branches/:id` | Obtiene una sucursal por UUID |
| `PUT` | `/branches/:id` | Actualiza una sucursal |
| `PATCH` | `/branches/:id/activate` | Activa una sucursal desactivada |
| `PATCH` | `/branches/:id/deactivate` | Desactiva una sucursal (borrado lógico) |

Filtros: `companyId`, `search`, `isActive`, `page`, `limit`.

### Usuarios

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/users` | Registra un usuario |
| `GET` | `/users` | Lista con paginación y filtros |
| `GET` | `/users/:id` | Obtiene un usuario por UUID |
| `PUT` | `/users/:id` | Actualiza correo y nombre de usuario |
| `PATCH` | `/users/:id/password` | Cambia la contraseña |
| `PATCH` | `/users/:id/activate` | Activa un usuario desactivado |
| `PATCH` | `/users/:id/deactivate` | Desactiva un usuario (borrado lógico) |

Filtros: `search`, `isActive`, `page`, `limit`.

### Ejemplos

Registrar una empresa:

```bash
curl -X POST http://localhost:3000/api/v1/companies \
  -H "Content-Type: application/json" \
  -d '{
    "code": "BOOT",
    "legalName": "BootService S.R.L.",
    "taxId": "1234567890",
    "email": "contacto@bootservice.com"
  }'
```

Registrar una sucursal:

```bash
curl -X POST http://localhost:3000/api/v1/branches \
  -H "Content-Type: application/json" \
  -d '{
    "companyId": "<uuid-de-la-empresa>",
    "code": "SUC-01",
    "name": "Sucursal Central",
    "address": "Av. Arce 1234, La Paz"
  }'
```

Listar con paginación y búsqueda:

```bash
curl "http://localhost:3000/api/v1/companies?search=boot&isActive=true&page=1&limit=20"
```

Registrar un usuario:

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan.perez@bootservice.com",
    "username": "juanperez",
    "password": "BootService2026"
  }'
```

---

## ⚙️ Requisitos

- **Node.js 22 o superior** (probado con Node 26).
- **pnpm 12** (el proyecto es un workspace de pnpm).
- **PostgreSQL 14 o superior** en ejecución.

---

## 🛠️ Instalación y ejecución

### 1. Instalar dependencias

Desde la raíz del monorepo:

```bash
pnpm install
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo y ajusta los datos de PostgreSQL:

```bash
cd apps/api
cp .env.example .env
```

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `APP_NAME` | Nombre de la aplicación | `BootService` |
| `APP_PORT` | Puerto HTTP de la API | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `DB_HOST` | Host de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_USERNAME` | Usuario de la base de datos | `postgres` |
| `DB_PASSWORD` | Contraseña de la base de datos | `********` |
| `DB_DATABASE` | Nombre de la base de datos | `bd_bootservice` |

### 3. Crear la base de datos

```bash
createdb bd_bootservice
```

### 4. Aplicar las migraciones

```bash
pnpm migration:run
```

### 5. Iniciar el servidor

```bash
# desarrollo
pnpm start

# modo watch
pnpm start:dev

# depuración
pnpm start:debug
```

La API queda disponible en `http://localhost:3000/api/v1` y la documentación en
`http://localhost:3000/docs`.

---

## 🗄️ Base de datos y migraciones

La base de datos se gestiona **solo con migraciones** (`synchronize: false`). El CLI de
TypeORM se ejecuta con **`tsx`** porque `ts-node` falla al resolver los imports `.js`
de los paquetes de Nest en ESM.

```bash
# Aplicar las migraciones pendientes
pnpm migration:run

# Ver el estado de las migraciones
pnpm migration:show

# Generar una migración comparando las entidades con la base de datos
pnpm migration:generate src/database/migrations/NombreDeLaMigracion

# Revertir la última migración
pnpm migration:revert
```

Migraciones incluidas:

| Migración | Descripción |
| --- | --- |
| `CreatePersons` | Crea la tabla `persons`. |
| `AddCompanies` | Crea la tabla `companies` con sus índices y checks. |
| `AddBranches` | Crea la tabla `branches` con FK a `companies`. |
| `CreateUsers` | Crea la tabla `users` con sus índices únicos y checks. |

---

## 🧪 Pruebas y calidad

```bash
# Pruebas unitarias
pnpm test

# Pruebas en modo watch
pnpm test:watch

# Cobertura
pnpm test:cov

# Pruebas e2e
pnpm test:e2e

# Linter (Oxlint con información de tipos)
pnpm lint

# Formato (Prettier)
pnpm format
```

Estado actual:

| Comprobación | Resultado |
| --- | --- |
| `pnpm build` | ✅ Compila sin errores |
| `pnpm test` | ✅ 41 pruebas unitarias aprobadas |
| `pnpm lint` | ✅ 0 advertencias, 0 errores |

---

## 🚀 Despliegue

```bash
# Compilar a dist/
pnpm build

# Ejecutar la build de producción
pnpm start:prod
```

También se puede desplegar con **NestJS Mau**:

```bash
pnpm deploy
```

---

## 📈 Observabilidad (opcional)

Para producción se puede integrar [NestJS Observe](https://observe.nestjs.com), que añade
trazas, métricas, logs y seguimiento de errores con una sola dependencia:

```bash
npx @nestjs/observe link
```

El comando instala `@nestjs/observe`, lo conecta en `AppModule` y `main.ts`, y escribe
`OBSERVE_APP_KEY` y `OBSERVE_APP_SECRET` en `.env`.

---

## 📐 Convenciones del proyecto

- **ESM**: `"type": "module"` y imports relativos con extensión `.js`.
- **Migraciones**: nunca usar `synchronize`; todo cambio de esquema pasa por una migración.
- **Borrado lógico**: los recursos se desactivan con `is_active`, no se eliminan físicamente,
  y pueden reactivarse con `PATCH /:id/activate` sin afectar a otros módulos.
- **Validación**: los DTOs validan y transforman la entrada; los servicios aplican las reglas de negocio.
- **Errores HTTP**: `NotFoundException` (404) para recursos inexistentes y `ConflictException`
  (409) para duplicados.

---

## 📄 Licencia

Proyecto privado — **UNLICENSED**. Todos los derechos reservados.

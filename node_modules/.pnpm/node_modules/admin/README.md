# BootService ERP - Panel administrativo

Frontend administrativo desarrollado con Vue 3, TypeScript, Vite, Tailwind CSS 4, Pinia, Vue Router, Axios, SweetAlert2 y Lucide.

## Requisitos

- Node.js compatible con Vite 6.
- pnpm 9 o superior (incluye pnpm 12).
- Backend NestJS ejecutándose en `http://localhost:3000`.
- Endpoint de personas disponible en `/api/v1/persons`.

## Integración en el monorepositorio

Copia la carpeta `admin` dentro de:

```text
bootservice/apps/admin
```

El archivo `pnpm-workspace.yaml` de la raíz debe incluir:

```yaml
packages:
  - "apps/*"
```

No reemplaces el `pnpm-workspace.yaml` existente si ya contiene esa configuración.

## Instalación

Desde la raíz del monorepositorio:

```bash
pnpm install
```

O desde `apps/admin`:

```bash
pnpm install
```

## Variables de entorno

El archivo `.env` contiene:

```dotenv
VITE_API_URL=/api/v1
```

En desarrollo, Vite utiliza el proxy definido en `vite.config.ts` para enviar `/api` a `http://localhost:3000`. Esto evita configurar CORS para el frontend local.

Si decides llamar directamente a la API desde el navegador, utiliza una URL absoluta, por ejemplo:

```dotenv
VITE_API_URL=http://localhost:3000/api/v1
```

En ese caso NestJS debe permitir el origen `http://localhost:5173` mediante CORS.

## Ejecutar

Terminal 1 - backend:

```bash
cd apps/api
pnpm start:dev
```

Terminal 2 - frontend, desde la raíz:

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

## Compilar

```bash
pnpm --filter admin build
```

## Endpoints utilizados

| Método | Endpoint | Uso |
|---|---|---|
| GET | `/api/v1/persons?page=1&limit=5` | Listar personas |
| POST | `/api/v1/persons` | Registrar persona |
| PATCH | `/api/v1/persons/:id` | Modificar persona |
| DELETE | `/api/v1/persons/:id` | Desactivar persona (según la implementación del backend) |

## Formato esperado del listado

El frontend espera que `GET /persons` devuelva:

```json
{
  "data": [],
  "total": 0,
  "page": 1,
  "limit": 5
}
```

## Consideraciones

1. Los valores del selector `DocumentType` (`CI`, `NIT`, `PASSPORT`, `OTHER`) deben coincidir con el enum y el DTO del backend.
2. El módulo supone que la persona tiene `id`, `personType`, `firstName`, `lastName`, `businessName`, `documentType`, `documentNumber`, `email`, `phone`, `address`, `isActive`, `createdAt` y `updatedAt`.
3. La acción de eliminar se muestra como desactivación lógica. El backend debe implementar `isActive = false` en lugar de borrar físicamente el registro.
4. Esta versión es una base de desarrollo. Todavía no implementa login ni autorización RBAC.

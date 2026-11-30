# Configuración local sin Docker

## 1. Instalar PostgreSQL

Descarga el instalador oficial para Windows desde <https://www.postgresql.org/download/windows/>.

Durante la instalación conserva:

- Puerto: `5432`.
- Componentes: PostgreSQL Server, pgAdmin y Command Line Tools.
- Usuario administrador: `postgres`.
- La contraseña que elijas para `postgres`.

## 2. Crear la base de datos del laboratorio

Abre SQL Shell (psql) o la Query Tool de pgAdmin y ejecuta:

```sql
CREATE USER securevault WITH PASSWORD 'change-me-local-only';
CREATE DATABASE securevault OWNER securevault;
```

Si ya existen, continúa sin volver a crearlos.

## 3. Generar secretos correctos

Desde PowerShell, dentro del proyecto:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Usa la primera salida como `DATA_ENCRYPTION_KEY` y la segunda como `SESSION_SECRET` en `.env`. La primera debe decodificar exactamente a 32 bytes. No compartas esas salidas.

## 4. Variables locales

`.env` debe contener nombres y valores locales equivalentes a:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgres://securevault:change-me-local-only@localhost:5432/securevault
SESSION_SECRET=TU_SEGUNDO_VALOR_GENERADO
DATA_ENCRYPTION_KEY=TU_PRIMER_VALOR_GENERADO
ALLOWED_ORIGIN=http://localhost:3000
TRUST_PROXY=0
LOG_LEVEL=info
```

## 5. Crear las tablas y arrancar

```powershell
npm ci
npm run db:init
npm test
npm start
```

En otra terminal:

```powershell
Invoke-RestMethod http://localhost:3000/health
```

Debe responder `{ "status": "ok" }`.

## Alternativa sin instalación local: PostgreSQL gestionado

Si no puedes instalar PostgreSQL en Windows, crea un proyecto PostgreSQL gestionado en Neon, copia la cadena desde `Connect` y úsala como `DATABASE_URL`. Conserva los parámetros `sslmode=require` y `channel_binding=require` que entregue Neon. En `.env` usa:

```env
DATABASE_URL=postgresql://...neon.tech/...?...sslmode=require&channel_binding=require
DATABASE_SSL=true
```

Después ejecuta desde el proyecto:

```powershell
npm run db:check
npm run db:init
```

La base sigue siendo PostgreSQL y cumple la alternativa indicada por el laboratorio; lo único que cambia es dónde se ejecuta el servidor de base de datos. No publiques la cadena de conexión.

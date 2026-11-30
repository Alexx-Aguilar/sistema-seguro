# SecureVault

API REST educativa para el laboratorio «Sistema seguro en Node.js: OWASP Top 10:2025, criptografía y despliegue».

## Estado

La base del proyecto implementa RF-01 a RF-08, sesiones opacas almacenadas como hash, Argon2id, AES-256-GCM con IV único por registro, validación Zod, consultas parametrizadas, control de propietario, roles, rate limiting, Helmet/CSP, CORS restringido, logs estructurados, auditoría, Docker y CI.

Quedan pendientes de ejecución en una cuenta del equipo: crear el repositorio remoto, aprovisionar PostgreSQL gestionado, configurar secretos de producción, desplegar, generar URL HTTPS y capturar evidencias de ZAP, SecurityHeaders y SSL Labs.

## Requisitos locales

- Node.js 22 LTS o superior.
- PostgreSQL 16 o superior instalado localmente, o PostgreSQL gestionado. Docker es opcional.
- Git.

Si PowerShell no reconoce `node` o `npm`, instala Node.js 22 LTS desde el instalador oficial y abre una terminal nueva. Luego verifica `node --version` y `npm --version`.

## Ejecución local

```powershell
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# Copia la salida en DATA_ENCRYPTION_KEY del .env y cambia SESSION_SECRET.
npm ci
npm run db:check
npm run db:init
npm start
```

La aplicación puede ejecutarse directamente con Node.js y PostgreSQL; no depende de Docker. Si no puedes instalar PostgreSQL localmente, usa la alternativa gestionada descrita en [`docs/setup-postgresql-windows.md`](docs/setup-postgresql-windows.md). Docker Compose queda como alternativa reproducible en [`docker-compose.yml`](docker-compose.yml).

La guía detallada para Windows está en [`docs/setup-postgresql-windows.md`](docs/setup-postgresql-windows.md).

Después de la primera instalación, confirma que se creó `package-lock.json` y súbelo al repositorio. El CI usa `npm ci`, no `npm install`, para garantizar instalaciones reproducibles.

Para usar Docker opcionalmente, sustituye `REPLACE_WITH_BASE64_32_BYTE_KEY` en `docker-compose.yml` por una clave generada y ejecuta `docker compose up --build`.

## API principal

| Método | Ruta | Requiere |
|---|---|---|
| POST | `/auth/register` | correo, nombre, contraseña compleja y dato sensible |
| POST | `/auth/login` | credenciales; crea cookie HttpOnly |
| POST | `/auth/logout` | sesión |
| POST | `/auth/forgot-password`, `/auth/reset-password` | token de un solo uso; el token no se guarda en claro |
| GET/POST | `/notes` | sesión; cada consulta filtra por `owner_id` |
| GET/PATCH/DELETE | `/notes/:id` | sesión y propiedad |
| GET | `/me` | sesión; dato sensible enmascarado |
| GET | `/admin/users`, `/admin/events` | sesión de administrador |
| PATCH | `/admin/users/:id/role` | administrador; registra el cambio |
| GET | `/health` | público; respuesta mínima |

## Despliegue recomendado

Para el laboratorio se recomienda Render para el primer despliegue didáctico: ofrece web services Node.js, TLS administrado y PostgreSQL gestionado, pero su plan gratuito duerme tras 15 minutos sin tráfico y su PostgreSQL gratuito tiene limitaciones; debe documentarse como entorno académico y no como producción real. Alternativas y justificación están en [`research/deep-research.md`](research/deep-research.md).

1. Crear PostgreSQL gestionado y copiar su URL privada/TLS.
2. Crear Web Service desde el repositorio.
3. Build: `npm ci`; start: `npm start`.
4. Configurar `NODE_ENV=production`, `DATABASE_URL`, `SESSION_SECRET`, `DATA_ENCRYPTION_KEY`, `ALLOWED_ORIGIN` y `TRUST_PROXY=1`.
5. Ejecutar `sql/schema.sql` una sola vez con el cliente PostgreSQL.
6. Verificar `/health`, HTTPS, cookies, logs y pruebas del informe.

Nunca subas `.env`, credenciales de prueba, claves, tokens o datos reales al repositorio.

La estructura completa y el orden recomendado están en [`docs/project-structure.md`](docs/project-structure.md). Después de registrar el primer usuario, conviértelo en administrador con:

```powershell
npm run db:promote-admin -- usuario@example.com
```

## Evidencias

Consulta [`docs/security-matrix.md`](docs/security-matrix.md) para el mapeo OWASP, [`docs/threat-model.md`](docs/threat-model.md) para A06 y [`research/deep-research.md`](research/deep-research.md) para la Fase 0.

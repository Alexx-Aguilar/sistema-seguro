# Estructura del proyecto

```text
securevault/
├── .env                  # secretos locales; nunca se sube a Git
├── .env.example          # nombres de variables sin secretos
├── .github/              # CI y Dependabot
├── docs/                 # guías, amenazas y evidencias
├── research/             # informe Deep Research
├── scripts/              # operaciones locales de PostgreSQL
├── sql/                  # esquema SQL versionado
├── src/                  # aplicación Node.js
├── test/                 # pruebas automatizadas
├── Dockerfile            # alternativa opcional
├── docker-compose.yml    # alternativa opcional
├── package.json
└── package-lock.json
```

## Flujo recomendado sin Docker

1. PostgreSQL Server ejecutándose en Windows.
2. Base `securevault` y usuario `securevault` creados desde pgAdmin.
3. `.env` configurado localmente.
4. `npm run db:check` para probar conexión.
5. `npm run db:init` para crear las tablas.
6. `npm test` y `npm audit --audit-level=high`.
7. `npm start` para iniciar la API.

## Comandos de base de datos

```powershell
npm run db:check
npm run db:init
npm run db:promote-admin -- usuario@example.com
```

El comando de administrador solo cambia el rol de un usuario ya registrado; nunca recibe ni almacena contraseñas.

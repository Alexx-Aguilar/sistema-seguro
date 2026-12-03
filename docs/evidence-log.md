# Registro de evidencias — SecureVault

URL de producción: `https://securevault-api-alexx.onrender.com`

> Las capturas originales están en la conversación. Al finalizar las pruebas, se organizarán en un informe visual.

| ID | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| E-01 | `GET /health` | `200` y `status: ok` | Confirmada |
| E-02 | Registro de usuario | Usuario creado sin devolver contraseña | Confirmada |
| E-03 | Inicio de sesión | Usuario autenticado y cookie de sesión | Confirmada |
| E-04 | Lectura de nota propia | Contenido de la nota disponible para su propietario | Confirmada |
| E-05 | IDOR: usuario B solicita nota de usuario A | `404 Not Found` | Confirmada |
| E-06 | Intentos de login incorrectos | `401 Unauthorized` | Confirmada |
| E-07 | Rate limiting | `429 Too Many Requests` | Confirmada |
| E-08 | Administrador consulta `/admin/events` | Lista de eventos de seguridad | Confirmada |
| E-09 | Usuario normal consulta `/admin/users` | `403 Forbidden` | Confirmada |
| E-10 | Logout | La sesión posterior devuelve `401` | Confirmada |
| E-11 | GitHub Actions | Workflow `secure-ci` en verde sobre `main` | Confirmada |
| E-12 | Auditoría de dependencias | `found 0 vulnerabilities` | Confirmada localmente |
| E-13 | Pruebas automatizadas | 3 pruebas pasan | Confirmada localmente |

## Datos que no deben aparecer en las capturas

- `.env`
- `DATABASE_URL`
- `SESSION_SECRET`
- `DATA_ENCRYPTION_KEY`
- Contraseñas
- Tokens de sesión

## Próxima prueba

Cerrar la sesión de administrador y comprobar que una solicitud posterior a `/me` devuelve `401 Unauthorized`.

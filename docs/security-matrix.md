# Matriz de evidencia OWASP Top 10:2025

| Categoría | Mitigación implementada | Evidencia que debe capturarse |
|---|---|---|
| A01 Broken Access Control | `authenticate`, `requireRole` y `WHERE owner_id=$2`; denegación por defecto | Usuario A solicita nota de B y recibe 404; usuario sin rol recibe 403 |
| A02 Security Misconfiguration | Helmet/CSP, `x-powered-by` desactivado, CORS limitado, errores genéricos | Cabeceras de producción y reporte SecurityHeaders |
| A03 Supply Chain | `package-lock.json`, `npm ci`, Dependabot y CI | `npm audit --audit-level=high`, workflow y Dependabot |
| A04 Cryptographic Failures | Argon2id, AES-256-GCM, IV aleatorio, claves en entorno, cookies Secure | BD ilegible, hashes `$argon2id$`, reporte SSL Labs |
| A05 Injection | Zod, límites de JSON y consultas parametrizadas | Pruebas con `' OR 1=1 --` y `<script>` |
| A06 Insecure Design | Límites de tamaño, límite de intentos y modelo de amenazas | `docs/threat-model.md` |
| A07 Authentication Failures | Rate limit, mensajes genéricos, sesión de 2 horas y logout invalidante | Login repetido devuelve 429; cookie y sesión revocada |
| A08 Integrity Failures | `npm ci`, lockfile, CI y JWT no usado; cookies opacas | Log de pipeline exitoso y revisión de dependencias |
| A09 Logging/Alerting | Pino JSON, eventos de login, logout y registro; redacción de secretos | Muestra de logs y `/admin/events` |
| A10 Exceptional Conditions | Manejador global, `unhandledRejection`, respuestas genéricas | Error forzado: cliente ve mensaje genérico y log contiene detalle |

Las capturas de herramientas externas deben generarse solamente contra la URL propia del equipo.

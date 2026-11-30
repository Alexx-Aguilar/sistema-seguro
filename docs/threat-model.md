# Modelo de amenazas resumido (STRIDE)

## Flujo

Cliente -> HTTPS/host -> Express -> PostgreSQL. El cliente recibe solo una cookie de sesión opaca. Las notas y el campo sensible se cifran antes de persistirlos; las contraseñas y tokens de recuperación se almacenan como hashes.

## Amenazas y controles

| STRIDE | Amenaza | Control |
|---|---|---|
| Spoofing | Robo o adivinación de credenciales | Argon2id, rate limiting, mensajes genéricos, cookie HttpOnly/Secure |
| Tampering | Alteración de notas en BD | AES-256-GCM detecta cambios mediante tag |
| Repudiation | Negar un login o acceso denegado | `security_events` con IP, usuario y fecha |
| Information disclosure | Fuga de notas, contraseñas o secretos | `owner_id`, roles, cifrado, redacción de logs, errores genéricos |
| Denial of service | Fuerza bruta o cuerpos grandes | rate limit y límite JSON de 32 KB |
| Elevation of privilege | Cambiar rol o acceder al panel | Rol consultado en servidor; rutas admin separadas |

## Límites de negocio

El laboratorio limita cada petición JSON a 32 KB, títulos a 120 caracteres, contenido de nota a 10 000 caracteres y sesiones a 2 horas. Para una versión real se añadirían cuotas por usuario, paginación, rotación de claves versionada, MFA y alertas externas.

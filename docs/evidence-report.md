# Informe de evidencias — SecureVault

## 1. Información del proyecto

| Campo | Valor |
|---|---|
| Proyecto | SecureVault — Sistema seguro en Node.js |
| Repositorio | https://github.com/Alexx-Aguilar/sistema-seguro |
| URL de producción | https://securevault-api-alexx.onrender.com |
| Base de datos | PostgreSQL gestionado en Neon |
| Rama evaluada | `main` |

## 2. Resumen

La aplicación fue desplegada en Render y conectada a PostgreSQL en Neon. Se verificaron autenticación, sesiones, cifrado, control de acceso por propietario, roles administrativos, registro de eventos y limitación de intentos de login.

## 3. Evidencias funcionales y de seguridad

| ID | Evidencia | Resultado | Captura |
|---|---|---|---|
| E-01 | `GET /health` | Responde `200` con `status: ok` | Adjuntar captura de PowerShell |
| E-02 | Registro | Usuario creado sin exponer la contraseña | Adjuntar captura de registro |
| E-03 | Login | Sesión autenticada creada correctamente | Adjuntar captura de login |
| E-04 | Perfil `/me` | Dato sensible mostrado de forma enmascarada | Adjuntar captura de `/me` |
| E-05 | Nota propia | El propietario puede leer su nota | Adjuntar captura de nota |
| E-06 | Protección IDOR | Usuario B recibe `404` al solicitar nota de Usuario A | Adjuntar captura `404` |
| E-07 | Login inválido | Intentos incorrectos reciben `401` | Adjuntar captura `401` |
| E-08 | Rate limiting | Después de varios intentos aparece `429 Too Many Requests` | Adjuntar captura `429` |
| E-09 | Eventos administrativos | Administrador consulta `/admin/events` | Adjuntar captura de eventos |
| E-10 | Control de roles | Usuario normal recibe `403 Forbidden` en `/admin/users` | Adjuntar captura `403` |
| E-11 | Logout | La sesión invalidada recibe `401` al consultar `/me` | Adjuntar captura `401` |
| E-12 | Integración continua | Workflow `secure-ci` en `main` aparece en verde | Adjuntar captura de GitHub Actions |

## 4. Verificaciones técnicas

### Pruebas automatizadas

```text
3 pruebas correctas, 0 fallos
```

Se verificó:

- Cifrado y descifrado AES-256-GCM.
- Rechazo de alteraciones mediante la etiqueta GCM.
- Entropía y hash de tokens de recuperación.

### Auditoría de dependencias

```text
npm audit --audit-level=high
found 0 vulnerabilities
```

### CI/CD

El workflow `secure-ci` ejecuta:

```text
npm ci
npm audit --audit-level=high
npm test
```

## 5. Controles de seguridad demostrados

- Argon2id para contraseñas.
- AES-256-GCM para información sensible.
- IV aleatorio por cifrado.
- Tokens de recuperación almacenados como hash.
- Sesiones opacas en cookies `HttpOnly`.
- Consultas parametrizadas contra inyección.
- Validación de entrada con Zod.
- Control de propietario para las notas.
- Roles `user` y `admin`.
- Rate limiting para login y recuperación.
- Helmet, CSP y CORS restringido.
- Logs estructurados y eventos de seguridad.
- Errores genéricos para el cliente.

## 6. Limitaciones y riesgos residuales

- La instancia gratuita de Render puede suspenderse después de un periodo de inactividad.
- El envío real de correos de recuperación requiere un proveedor SMTP o servicio de correo.
- Las capturas finales deben conservarse sin contraseñas, tokens ni variables secretas.

## 7. Archivos de apoyo

- [README.md](../README.md)
- [Matriz OWASP](security-matrix.md)
- [Modelo de amenazas](threat-model.md)
- [Guion de demostración](demo-script.md)
- [Registro de evidencias](evidence-log.md)

# Deep Research: despliegue de SecureVault

Fecha de consulta: 26 de noviembre de 2026. Los límites de planes cambian; antes de desplegar hay que revisar las páginas oficiales enlazadas.

## Resumen ejecutivo

Para este laboratorio conviene un PaaS porque reduce el trabajo operativo y proporciona HTTPS administrado, logs y despliegue desde Git. Se propone Render como primera opción académica, con PostgreSQL gestionado y secretos del panel. Railway es una alternativa simple con cuota mensual gratuita limitada. Docker ofrece portabilidad, pero requiere un host. Un VPS ofrece el mayor control y más responsabilidad. En cualquier opción, la base de datos debe usar TLS, mínimo privilegio y no exponerse públicamente.

## 1. PaaS, contenedores y VPS/IaaS

Un PaaS abstrae sistema operativo, proxy, certificados y parte del escalado. La ventaja es velocidad y menor mantenimiento; la desventaja es menor control y dependencia del proveedor. Docker empaqueta la aplicación y sus dependencias de forma reproducible, pero no es por sí mismo un proveedor: aún se necesita un host, red, secretos, actualizaciones y observabilidad. Un VPS/IaaS entrega una máquina virtual con máximo control y flexibilidad, a cambio de configurar firewall, Nginx/Caddy, TLS, actualizaciones, copias de seguridad, usuarios, PM2/systemd y monitoreo.

## 2. Comparación de plataformas

| Plataforma | Plan de entrada consultado | Sueño/limitaciones | BD/HTTPS/región | Adecuación |
|---|---|---|---|---|
| Render | Web service y datastores gratuitos para evaluación | Web service gratuito duerme tras 15 min; PostgreSQL gratuito expira tras 30 días según su documentación | PostgreSQL gestionado, TLS administrado, región elegida al crear servicio | Mejor para demo rápida, no para datos reales |
| Railway | $0, $1 de uso mensual y servicios que duermen por inactividad | Servicios duermen tras 5–10 min sin tráfico saliente; región y dominio personalizado requieren plan superior | PostgreSQL de un nodo y dominio `*.up.railway.app`; TLS del servicio | Sencillo, pero la cuota es pequeña |
| Fly.io | Modelo de consumo; la página oficial indica precios por recursos y asignaciones aplicables | No asumir “free tier” permanente; validar elegibilidad y costo antes de crear recursos | Apps como máquinas/contendores, red global y regiones seleccionables | Buen control y distribución, mayor complejidad |

Fuentes oficiales: [Render Free](https://render.com/docs/free), [Railway Free Plan](https://docs.railway.com/pricing/free-plan), [Fly.io Pricing](https://fly.io/pricing/).

## 3. Variables y secretos

Un `.env` sirve para desarrollo local si está excluido por `.gitignore`, pero no es un gestor de secretos: puede filtrarse, copiarse en backups o aparecer en logs. En producción, `DATABASE_URL`, `SESSION_SECRET` y `DATA_ENCRYPTION_KEY` deben configurarse en el panel del proveedor o un gestor dedicado, con acceso mínimo, auditoría y rotación. La imagen de Docker nunca debe contener secretos.

## 4. TLS, Let's Encrypt y HSTS

TLS autentica el servidor mediante un certificado y cifra el canal. Let's Encrypt automatiza certificados de dominio con ACME; el proveedor suele renovar por el usuario. HSTS indica al navegador que use HTTPS durante un periodo y evita degradaciones a HTTP; debe habilitarse solo cuando HTTPS esté funcionando correctamente.

## 5. Proxy inverso y `trust proxy`

Nginx o Caddy terminan TLS, redirigen HTTP a HTTPS, aplican límites y reenvían tráfico a Node.js por una red privada. Express necesita `app.set('trust proxy', 1)` cuando existe un proxy confiable para interpretar `X-Forwarded-Proto` y la IP real. Configurarlo sin un proxy confiable permite falsificar IPs y romper rate limiting; por eso el valor se controla por variable de entorno.

## 6. Gestor de procesos

PM2 o systemd reinician Node.js ante fallos y permiten logs/health checks en un VPS. En Docker, el reinicio lo gestiona el runtime/orquestador; en un PaaS lo gestiona la plataforma. Aun así, la aplicación debe terminar ante errores no recuperables y registrar eventos sin secretos.

## 7. CI/CD con GitHub Actions

El workflow incluido hace checkout, instala Node 22, ejecuta `npm ci`, `npm audit` y pruebas con PostgreSQL de servicio. Después de añadir pruebas de integración, el último job puede llamar al proveedor de deploy mediante un token almacenado como secreto de GitHub. Los permisos del workflow se reducen a `contents: read`; los secretos no se imprimen.

## 8. Base de datos gestionada

Neon, Supabase y MongoDB Atlas ofrecen opciones gestionadas; para este proyecto PostgreSQL mantiene el modelo relacional y consultas parametrizadas. La conexión debe usar TLS, usuario de mínimo privilegio, contraseña fuerte, reglas de red y backups. No se debe abrir PostgreSQL a `0.0.0.0/0` sin una razón temporal y documentada.

## 9. Desarrollo frente a producción

En producción: `NODE_ENV=production`, HTTPS obligatorio, cookies `Secure`, CORS con origen exacto, errores genéricos al cliente, logs JSON sin datos sensibles, secretos del proveedor, pool de BD con timeouts y `trust proxy` correcto. En desarrollo puede permitirse HTTP local y logs más detallados, pero nunca se deben reutilizar datos reales.

## 10. Verificación posterior

1. `npm audit --audit-level=high` y revisión de Dependabot.
2. OWASP ZAP baseline contra la URL propia.
3. SecurityHeaders para cabeceras y CSP.
4. SSL Labs para TLS.
5. Pruebas manuales: IDOR entre usuarios, inyección, XSS, rate limit, logout y errores.
6. `/health` no debe mostrar versiones, rutas ni secretos.

Fuentes técnicas: [Node.js Security Best Practices](https://nodejs.org/en/learn/getting-started/security-best-practices), [Node crypto](https://nodejs.org/api/crypto.html), [Express Production Security](https://expressjs.com/en/advanced/best-practice-security.html), [GitHub Actions Node.js](https://docs.github.com/en/actions/automating-builds-and-tests/building-and-testing-nodejs), [OWASP Top 10](https://owasp.org/Top10/2025/), [OWASP Node.js Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html), [Let's Encrypt](https://letsencrypt.org/how-it-works/), [OWASP ZAP](https://www.zaproxy.org/docs/docker/baseline-scan/).

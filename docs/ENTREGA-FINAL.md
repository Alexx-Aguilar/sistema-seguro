# Checklist de entrega - SecureVault

## Material que debe entregar

- Repositorio: https://github.com/Alexx-Aguilar/sistema-seguro
- Produccion: https://securevault-api-alexx.onrender.com
- Informe de evidencias: `evidence-report-final.html`
- Paquete de capturas: `SecureVault-evidencias-final.zip`
- Matriz OWASP: `security-matrix.md`
- Investigacion: `../research/deep-research.md`
- Guion de demostracion: `demo-script.md`
- Codigo fuente, pruebas, SQL y workflow de GitHub Actions.

## Verificaciones realizadas

- 13 capturas de evidencia presentes.
- Registro, login, perfil y notas comprobados.
- Proteccion IDOR comprobada con `404`.
- Login invalido comprobado con `401`.
- Rate limiting comprobado con `429`.
- Acceso administrativo de usuario normal bloqueado con `403`.
- Eventos administrativos comprobados.
- Logout comprobado con `401` posterior.
- Render muestra el servicio `Live`.
- CI `secure-ci` aparece exitoso.
- Pruebas automatizadas: 3 correctas.
- Auditoria de dependencias: 0 vulnerabilidades high/critical.

## Antes de subir o entregar

No incluir `.env`, contrasenas, cookies, tokens, `DATABASE_URL`, `SESSION_SECRET` ni `DATA_ENCRYPTION_KEY`.

Para la demostracion, mostrar primero `/health`, luego registro/login, una nota propia, el bloqueo IDOR, el `403` administrativo y el `429`.

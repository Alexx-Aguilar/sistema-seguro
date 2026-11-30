# Guion de demostración (10 minutos)

## Preparación

1. Ejecutar `npm run db:check`.
2. Ejecutar `npm run db:init`.
3. Ejecutar `npm start`.
4. Abrir la colección de Postman en `postman/SecureVault.postman_collection.json`.

## Demostración

1. Mostrar `GET /health` y explicar que no revela versiones.
2. Registrar un usuario y mostrar que el registro no devuelve la contraseña.
3. Iniciar sesión y mostrar la cookie `sv_session` con HttpOnly.
4. Crear una nota y leerla desde la API.
5. Abrir PostgreSQL y mostrar que `password_hash` comienza con `$argon2id$`.
6. Mostrar que `content_ciphertext` contiene segmentos Base64 y no texto legible.
7. Crear un segundo usuario y probar que no puede acceder a la nota del primero: debe recibir `404`.
8. Repetir login incorrecto hasta obtener `429`.
9. Mostrar `/admin/events` con login exitoso/fallido y accesos denegados.
10. Mostrar el workflow de CI y explicar HTTPS, secretos y `NODE_ENV=production`.

Nunca mostrar en la demo el valor de `.env`, contraseñas reales, tokens o la cadena de conexión de la base.

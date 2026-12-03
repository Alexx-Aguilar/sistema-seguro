# Checklist final de capturas

Guarda todas las imagenes en esta carpeta con estos nombres exactos:

| Nombre | Estado |
|---|---|
| `E01-health.png` | Captura correcta recibida; falta guardar el archivo |
| `E02-register.png` | Correcta, pero recortar la linea `password` |
| `E03-login.png` | Correcta; no mostrar contrasena ni cookie |
| `E04-profile.png` | Correcta; no mostrar cookie |
| `E05-note.png` | Correcta; no mostrar secretos |
| `E06-idor-404.png` | Ya guardada y revisada |
| `E07-login-401.png` | Correcta; falta guardar el archivo |
| `E08-rate-limit-429.png` | Ya guardada y revisada |
| `E09-admin-events.png` | Ya guardada y revisada |
| `E10-role-403.png` | Ya guardada y revisada |
| `E11-logout-401.png` | Ya guardada y revisada |
| `E12-github-actions.png` | Ya guardada y revisada |
| `E13-render-live.png` | Correcta; falta guardar el archivo |

## Pasos para guardar las pendientes

1. En el mensaje de ChatGPT, haz clic derecho sobre cada imagen pendiente.
2. Selecciona **Guardar imagen como**.
3. Abre esta carpeta: `C:\Users\Fwd Costa Rica\Downloads\Lab_sistema_seguro\docs\evidencias`.
4. Usa exactamente el nombre indicado en la tabla.
5. Para `E02-register.png`, recorta la linea donde aparece `password`.
6. No guardes `.env`, `DATABASE_URL`, `SESSION_SECRET`, `DATA_ENCRYPTION_KEY`, cookies ni tokens.
7. Comprueba desde PowerShell:

```powershell
Get-ChildItem -LiteralPath "docs\evidencias" -File | Select-Object Name,Length
```

La carpeta queda completa cuando existan los 13 archivos `E01` a `E13` con tamano mayor que cero.

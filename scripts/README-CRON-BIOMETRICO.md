# Cron nocturno del biométrico

## Flujo recomendado

Hostinger ejecuta el script, el script llama una ruta propia de Next.js y Next:

1. Firma temporalmente un JWT de servicio usando `JWT_SECRET`.
2. Consulta al API Node las identificaciones biométricas activas.
3. Consulta Geovictoria para esas identificaciones.
4. Envía las marcas transformadas al endpoint de inserción del API Node.

## Variables del script Hostinger

Configurar en `/home/u235267877/domains/intranet.consumerelectronicsgroup.com/hbuilds/config/.env`:

- `INTRANET_URL=https://intranet.consumerelectronicsgroup.com`
- `CRON_BIOMETRIC_SECRET=<secreto-aleatorio>`
- `BIOMETRIC_LOOKBACK_DAYS=1`

## Variables de Next.js

El proyecto Next.js debe tener:

- `API_NODE`
- `GEOVICTORIA_TOKEN`
- `CRON_BIOMETRIC_SECRET` con el mismo valor que el archivo `.env` de Hostinger.
- `JWT_SECRET` con exactamente el mismo secreto usado por el API Node.

No se requiere `CRON_BIOMETRIC_USER`, `CRON_BIOMETRIC_PASSWORD` ni `BIOMETRIC_IDENTIFIERS`; no cambian usuarios ni se mantienen listas manuales.

## Comando Hostinger

```bash
/opt/alt/alt-nodejs24/root/bin/node --env-file=/home/u235267877/domains/intranet.consumerelectronicsgroup.com/hbuilds/config/.env /home/u235267877/domains/intranet.consumerelectronicsgroup.com/hbuilds/current/nodejs/scripts/cron.js
```

Expresión cron sugerida:

```text
0 23 * * *
```

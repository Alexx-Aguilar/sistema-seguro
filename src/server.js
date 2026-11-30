import app from './app.js';
import { config } from './config.js';
import { logger } from './logger.js';

process.on('unhandledRejection', (reason) => logger.error({ reason }, 'unhandled rejection'));
process.on('uncaughtException', (error) => { logger.fatal({ err: error }, 'uncaught exception'); process.exit(1); });
app.listen(config.PORT, () => logger.info({ port: config.PORT, env: config.NODE_ENV }, 'SecureVault listening'));

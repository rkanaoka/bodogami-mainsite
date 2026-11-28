const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const env = process.env;
const isProd = env.NODE_ENV === 'production';

if (isProd && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) {
  throw new Error('SESSION_SECRET precisa ter pelo menos 32 caracteres em produção (.env).');
}

module.exports = {
  isProd,
  port: Number(env.PORT) || 3000,
  baseUrl: (env.BASE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  sessionSecret: env.SESSION_SECRET || 'dev-only-secret-change-me-dev-only-secret',
  // Atrás do proxy do cPanel/Passenger (necessário para cookies "secure" e IP real)
  trustProxy: env.TRUST_PROXY !== 'false',
  db: {
    host: env.DB_HOST || 'localhost',
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'bodogami',
  },
  smtp: env.SMTP_HOST
    ? {
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT) || 465,
        secure: env.SMTP_SECURE !== 'false',
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      }
    : null,
  mailFrom: env.MAIL_FROM || env.SMTP_USER || '',
  uploadDir: path.join(__dirname, '..', 'public', 'uploads'),
  maxUploadMb: Number(env.MAX_UPLOAD_MB) || 8,
};

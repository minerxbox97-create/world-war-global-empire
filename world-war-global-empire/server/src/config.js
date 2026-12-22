import 'dotenv/config';
export const config = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL || '',
  pgSsl: process.env.PGSSL === 'true',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  baleToken: process.env.BALE_BOT_TOKEN || '',
  baleMode: process.env.BALE_AUTH_MODE || 'disabled',
  appUrl: process.env.PUBLIC_APP_URL || ''
};
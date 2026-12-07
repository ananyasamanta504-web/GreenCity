import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env if present, then backend/.env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'greencity-dev-secret-change-in-prod'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  waqiToken: process.env.WAQI_API_TOKEN || '',
  openAqKey: process.env.OPENAQ_API_KEY || '',
  nominatimUserAgent:
    process.env.NOMINATIM_USER_AGENT || 'GreenCityGlobalPlatform/1.0 (contact@greencity.global)',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@greencity.global',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  seedDemoData: process.env.SEED_DEMO_DATA === 'true'
};

export function validateEnv() {
  if (env.nodeEnv === 'production') {
    if (!env.mongoUri) {
      throw new Error('MONGODB_URI is required in production.');
    }
    if (!env.jwtSecret || env.jwtSecret.length < 24) {
      throw new Error('A strong JWT_SECRET (min 24 characters) is required in production.');
    }
  }
}

import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;
let connectionMode = 'disconnected';

export function getDbConnectionMode() {
  return connectionMode;
}

export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  if (env.useInMemoryDb && env.nodeEnv !== 'production') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    connectionMode = 'in-memory-dev';
    console.log('[DB] Connected to in-memory MongoDB (development/test mode)');
    return mongoose.connection;
  }

  const targetUri = env.mongoUri || 'mongodb://127.0.0.1:27017/greencity';

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 5000
    });
    connectionMode = targetUri.includes('mongodb+srv://') ? 'atlas' : 'mongodb';
    console.log(`[DB] Connected to ${connectionMode} successfully`);
    return mongoose.connection;
  } catch (err) {
    if (env.nodeEnv !== 'production') {
      console.warn(`[DB] Primary MongoDB unavailable (${err.message}). Attempting in-memory dev fallback...`);
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        memoryServer = await MongoMemoryServer.create();
        await mongoose.connect(memoryServer.getUri());
        connectionMode = 'in-memory-fallback';
        console.log('[DB] Connected to in-memory MongoDB fallback (dev only)');
        return mongoose.connection;
      } catch (memErr) {
        console.error('[DB] In-memory MongoDB fallback failed:', memErr.message);
      }
    }
    throw err;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  connectionMode = 'disconnected';
}

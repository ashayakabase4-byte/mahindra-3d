import mongoose from 'mongoose';

let connected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env['MONGODB_URI'] || 'mongodb://127.0.0.1:27017/mahindra-showroom';
  if (connected) return true;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    connected = true;
    console.log('[MongoDB] Connected →', uri.replace(/\/\/.*@/, '//***@'));
    return true;
  } catch (err) {
    console.warn('[MongoDB] Unavailable — using in-memory fallback.', (err as Error).message);
    return false;
  }
}

export function isDatabaseConnected(): boolean {
  return connected && mongoose.connection.readyState === 1;
}

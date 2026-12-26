import mongoose from 'mongoose';

let memoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/travelsync';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return { usingMemoryDB: false };
  } catch (err) {
    const allowFallback =
      process.env.NODE_ENV !== 'production' &&
      process.env.USE_MEMORY_DB_FALLBACK !== 'false';

    if (!allowFallback) {
      console.error(`MongoDB connection error: ${err.message}`);
      process.exit(1);
    }

    console.warn(
      `Local MongoDB not reachable (${err.message}). Starting in-memory MongoDB server for development...`
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'travelsync' },
    });
    const memUri = memoryServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`In-memory MongoDB started: ${conn.connection.host}`);
    return { usingMemoryDB: true };
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

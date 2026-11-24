import mongoose from "mongoose";

const { MONGODB_URI, MONGODB_DB_NAME } = process.env;

const PREVIEW = process.env.DATA_MODE === "fixtures";


const globalWithMongoose = globalThis;

if (!globalWithMongoose.__mongooseConnection) {
  globalWithMongoose.__mongooseConnection = { conn: null, promise: null };
}

const cached = globalWithMongoose.__mongooseConnection;

export async function connectToDb() {
  // Preview mode never opens a database connection (models are in-memory).
  if (PREVIEW) return null;
  // Checked at call time (not import time) so builds don't need database access.
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not defined in the environment variables.");
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const options = {
      bufferCommands: false,
      dbName: MONGODB_DB_NAME ?? "photographyTestDb",
    };

    cached.promise = mongoose.connect(MONGODB_URI, options).then((mongoose) => {
      return mongoose.connection;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

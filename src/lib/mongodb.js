import { MongoClient } from "mongodb";

const mongoGlobal = globalThis;

export async function getDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!mongoGlobal.iqbalMongoClientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    mongoGlobal.iqbalMongoClientPromise = client.connect().catch((error) => {
      delete mongoGlobal.iqbalMongoClientPromise;
      throw error;
    });
  }

  const client = await mongoGlobal.iqbalMongoClientPromise;
  return client.db(process.env.MONGODB_DB || "iqbal_engineering");
}

export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

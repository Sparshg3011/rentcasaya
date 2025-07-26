import { MongoClient, Db, Collection } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToMongoDB(): Promise<Db> {
  if (db) {
    return db;
  }

  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    
    client = new MongoClient(uri);
    await client.connect();
    
    db = client.db('newsletter_db');
    console.log('✅ Connected to MongoDB');
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
}

export async function getNewsletterCollection(): Promise<Collection> {
  const database = await connectToMongoDB();
  return database.collection('subscribers');
}

export async function closeMongoDB(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
} 
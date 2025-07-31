import { MongoClient, Db, Collection } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToMongoDB(): Promise<Db> {
  if (db && client) {
    try {
      // Ping the database to check if connection is still alive
      await db.admin().ping();
      return db;
    } catch (error) {
      console.log('❌ Existing connection is stale, reconnecting...');
      client = null;
      db = null;
    }
  }

  try {
    const uri = process.env.MONGODB_URI;
    
    if (!uri) {
      console.error('❌ MONGODB_URI environment variable is not set');
      throw new Error('MONGODB_URI environment variable is not set');
    }
    
    console.log('🔄 MongoDB URI found, length:', uri.length);
    console.log('🔄 MongoDB URI starts with:', uri.substring(0, 20) + '...');
    
    // Optimized settings for serverless environments
    const mongoOptions = {
      // Connection pool settings for serverless
      maxPoolSize: 1, // Keep connection pool small for serverless
      minPoolSize: 0,
      maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      
      // Timeout settings optimized for serverless
      serverSelectionTimeoutMS: 5000, // 5 seconds to select a server
      connectTimeoutMS: 10000, // 10 seconds to establish connection
      socketTimeoutMS: 45000, // 45 seconds for socket operations
      
      // Retry settings
      retryWrites: true,
      retryReads: true,
      
      // Compression for faster data transfer
      compressors: ['zstd', 'zlib'],
    };
    
    console.log('🔄 Creating MongoDB client with options:', JSON.stringify(mongoOptions, null, 2));
    client = new MongoClient(uri, mongoOptions);
    
    console.log('🔄 Attempting to connect to MongoDB...');
    const startTime = Date.now();
    await client.connect();
    const connectionTime = Date.now() - startTime;
    
    console.log(`✅ Connected to MongoDB in ${connectionTime}ms`);
    
    db = client.db('newsletter_db');
    console.log('✅ Database instance created successfully');
    
    // Test the connection with a simple operation
    await db.admin().ping();
    console.log('✅ MongoDB ping successful');
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error details:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', error);
    
    client = null;
    db = null;
    throw error;
  }
}

export async function getNewsletterCollection(): Promise<Collection> {
  try {
    const database = await Promise.race([
      connectToMongoDB(),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('MongoDB connection timeout after 8 seconds')), 8000)
      )
    ]);
    return database.collection('subscribers');
  } catch (error) {
    console.error('❌ Failed to get newsletter collection:', error);
    throw error;
  }
}

export async function closeMongoDB(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
} 
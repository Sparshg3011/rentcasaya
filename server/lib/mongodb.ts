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
    
    // Check if URI looks like MongoDB Atlas (common deployment issue)
    if (uri.includes('mongodb.net') || uri.includes('mongodb+srv')) {
      console.log('🔄 Detected MongoDB Atlas connection');
      console.log('🔄 Ensure IP whitelist includes 0.0.0.0/0 for Vercel compatibility');
    }
    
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
      
      // SSL/TLS settings for MongoDB Atlas and Vercel compatibility
      tls: true,
      tlsAllowInvalidCertificates: false,
      tlsAllowInvalidHostnames: false,
      
      // Compression for faster data transfer (remove problematic compressors)
      compressors: ['zlib'] as ('zlib' | 'none' | 'snappy' | 'zstd')[],
    };
    
    client = new MongoClient(uri, mongoOptions);
    
    console.log('🔄 Connecting to MongoDB...');
    await client.connect();
    
    db = client.db('newsletter_db');
    
    // Test the connection with a simple operation
    await db.admin().ping();
    console.log('✅ MongoDB connected and tested successfully');
    
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    // Provide helpful error messages for common issues
    if (error.message.includes('SSL') || error.message.includes('TLS')) {
      console.error('💡 TLS/SSL error detected. Check MongoDB Atlas TLS version compatibility.');
    }
    if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('💡 DNS resolution failed. Check MongoDB connection string.');
    }
    if (error.message.includes('Authentication failed')) {
      console.error('💡 Authentication failed. Check MongoDB username/password.');
    }
    if (error.message.includes('connect') && error.message.includes('timeout')) {
      console.error('💡 Connection timeout. Check MongoDB Atlas IP whitelist (should include 0.0.0.0/0 for Vercel).');
    }
    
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
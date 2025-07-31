import { MongoClient, Db, Collection } from 'mongodb';

let client: MongoClient | null = null;
let db: Db | null = null;

// Helper function to parse and modify connection string for Vercel
function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  // If it's already a standard connection string, return as-is
  if (uri.startsWith('mongodb://')) {
    return uri;
  }

  // For mongodb+srv, add retryWrites and w parameters if not present
  if (uri.startsWith('mongodb+srv://')) {
    const url = new URL(uri);
    
    // Ensure these parameters are set for Vercel compatibility
    if (!url.searchParams.has('retryWrites')) {
      url.searchParams.set('retryWrites', 'true');
    }
    if (!url.searchParams.has('w')) {
      url.searchParams.set('w', 'majority');
    }
    
    return url.toString();
  }

  return uri;
}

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
    const uri = getMongoUri();
    
    console.log('🔄 MongoDB connection attempt starting...');
    console.log('🔄 Connection string format:', uri.substring(0, 20) + '...');
    
    // Try a minimal configuration first
    const mongoOptions = {
      // Minimal options for debugging
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
    };
    
    console.log('🔄 Attempting connection with minimal options...');
    
    try {
      client = new MongoClient(uri, mongoOptions);
      await client.connect();
      
      db = client.db('newsletter_db');
      await db.admin().ping();
      
      console.log('✅ MongoDB connected successfully with minimal options');
      return db;
      
    } catch (minimalError: any) {
      console.error('❌ Minimal connection failed:', minimalError.message);
      
      // If minimal fails, try without any options
      console.log('🔄 Attempting connection with NO options (using defaults)...');
      
      client = new MongoClient(uri);
      await client.connect();
      
      db = client.db('newsletter_db');
      await db.admin().ping();
      
      console.log('✅ MongoDB connected with default options');
      return db;
    }
    
  } catch (error: any) {
    console.error('❌ MongoDB connection failed completely');
    console.error('Error:', error.message);
    
    // Detailed error analysis
    if (error.message.includes('SSL') || error.message.includes('TLS') || error.message.includes('ssl3_read_bytes')) {
      console.error('🔍 SSL/TLS Error Detected!');
      console.error('📌 Common fixes:');
      console.error('   1. Ensure MongoDB Atlas IP whitelist includes 0.0.0.0/0');
      console.error('   2. Check if your cluster uses MongoDB 4.4+ (older versions have SSL issues)');
      console.error('   3. Try using the legacy connection string (mongodb:// instead of mongodb+srv://)');
      console.error('   4. Verify your Atlas cluster is not paused or terminated');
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
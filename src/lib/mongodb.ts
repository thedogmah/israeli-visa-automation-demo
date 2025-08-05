import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI as string;

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    console.log('MongoDB: Using cached connection');
    return cached.conn;
  }
  if (!cached.promise) {
    if (!MONGODB_URI) {
      console.error('MongoDB: MONGODB_URI not defined!');
      throw new Error('Please define the MONGODB_URI environment variable in your .env.local file');
    }
    
    // Validate the connection string format
    if (!MONGODB_URI.includes('mongodb+srv://') && !MONGODB_URI.includes('mongodb://')) {
      throw new Error('Invalid MONGODB_URI format. Should start with mongodb+srv:// or mongodb://');
    }
    
    console.log('MongoDB: Connecting to', MONGODB_URI.split('@')[1]);
    
    try {
      cached.promise = mongoose.connect(MONGODB_URI, {
        // Add connection options for better error handling
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
    } catch (error) {
      console.error('MongoDB: Connection setup failed:', error);
      throw error;
    }
  }
  
  try {
    cached.conn = await cached.promise;
    console.log('MongoDB: Connection established');
    return cached.conn;
  } catch (error) {
    console.error('MongoDB: Connection failed:', error);
    
    // Provide helpful error messages
    if (error instanceof Error) {
      if (error.message.includes('bad auth')) {
        throw new Error('MongoDB authentication failed. Please check your username and password in MONGODB_URI');
      } else if (error.message.includes('ENOTFOUND')) {
        throw new Error('MongoDB host not found. Please check your connection string');
      } else if (error.message.includes('ECONNREFUSED')) {
        throw new Error('MongoDB connection refused. Please check your connection string and network');
      }
    }
    
    throw error;
  }
}

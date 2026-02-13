import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

dotenv.config();

const fixDatabase = async () => {
  try {
    await connectDB();
    
    console.log('🔧 Fixing database indexes and collections...\n');
    
    // List all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📋 Found collections:', collections.map(c => c.name).join(', '));
    
    // Drop scholarships collection completely
    try {
      await mongoose.connection.db.dropCollection('scholarships');
      console.log('✅ Dropped scholarships collection');
    } catch (err) {
      console.log('ℹ️  Scholarships collection does not exist (will be created fresh)');
    }
    
    // Drop success stories collection
    try {
      await mongoose.connection.db.dropCollection('successstories');
      console.log('✅ Dropped successstories collection');
    } catch (err) {
      console.log('ℹ️  Success stories collection does not exist');
    }
    
    // Drop applications collection if exists
    try {
      await mongoose.connection.db.dropCollection('applications');
      console.log('✅ Dropped applications collection');
    } catch (err) {
      console.log('ℹ️  Applications collection does not exist');
    }
    
    console.log('\n✅ Database cleaned successfully!');
    console.log('👉 Now run: npm run seed\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

fixDatabase();

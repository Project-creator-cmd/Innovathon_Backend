import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Scholarship from './models/Scholarship.js';
import SuccessStory from './models/SuccessStory.js';
import connectDB from './config/db.js';
import { detectScamIndicators, calculateDifficultyLevel, estimateCompletionTime } from './utils/scamDetection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

connectDB();

const importData = async () => {
  try {
    // Read scholarships.json from root Scholar folder (parent of backend)
    const scholarshipsPath = path.resolve(__dirname, '..', 'scholarships.json');
    
    // Check if file exists
    if (!fs.existsSync(scholarshipsPath)) {
      console.error(`❌ ERROR: scholarships.json not found at ${scholarshipsPath}`);
      process.exit(1);
    }
    
    const scholarshipsData = JSON.parse(fs.readFileSync(scholarshipsPath, 'utf-8'));

    console.log(`📚 Found ${scholarshipsData.length} scholarships in JSON file`);

    // Clear existing scholarships
    await Scholarship.deleteMany();
    console.log('🗑️  Cleared existing scholarships');

    // Transform and enhance scholarships
    const enhancedScholarships = scholarshipsData.map(scholarship => {
      const scamAnalysis = detectScamIndicators(scholarship);
      const difficultyLevel = calculateDifficultyLevel(scholarship);
      const estimatedTime = estimateCompletionTime(scholarship);

      // Parse dates properly
      const deadlineDate = new Date(scholarship.deadline);
      const startDateDate = new Date(scholarship.startDate);

      // Determine status based on dates
      const today = new Date();
      let status = 'live';
      if (deadlineDate < today) {
        status = 'closed';
      } else if (startDateDate > today) {
        status = 'upcoming';
      }

      // Normalize field names - map from JSON to DB schema
      const normalized = {
        // Primary fields
        title: scholarship.name,
        name: scholarship.name,
        provider: 'Government of India', // Default provider
        amount: Number(scholarship.scholarshipAmount) || 0,
        scholarshipAmount: Number(scholarship.scholarshipAmount) || 0,
        
        // Eligibility criteria
        category: scholarship.category || 'All',
        gender: 'All', // Not specified in JSON, default to All
        educationLevel: scholarship.educationLevel,
        state: 'All India', // Default to All India unless specified
        incomeLimit: Number(scholarship.maxIncome) || 9999999,
        maxIncome: Number(scholarship.maxIncome) || 9999999,
        
        // Dates
        deadline: deadlineDate,
        startDate: startDateDate,
        registrationStartDate: startDateDate, // Use startDate as registration start
        
        // Links
        applicationLink: scholarship.apply_link,
        apply_link: scholarship.apply_link,
        
        // Status
        status: status,
        
        // Additional info
        stackable: scholarship.stackable !== false,
        eligibilityRules: scholarship.eligibilityRules || [],
        documentsRequired: scholarship.documentsRequired || [],
        
        // Enhanced metadata
        trustScore: scamAnalysis.trustScore,
        scamFlags: scamAnalysis.scamFlags,
        verified: scamAnalysis.verified,
        difficultyLevel,
        estimatedTimeToComplete: estimatedTime,
        successRate: Math.floor(Math.random() * 30) + 60 // Random 60-90%
      };

      console.log(`✓ Processed: ${normalized.title} - ₹${normalized.amount.toLocaleString('en-IN')} - Status: ${normalized.status}`);

      return normalized;
    });

    // Insert scholarships
    const insertedScholarships = await Scholarship.insertMany(enhancedScholarships);
    console.log(`✅ Inserted ${insertedScholarships.length} scholarships into MongoDB`);

    // Create indexes for performance
    console.log('📊 Creating database indexes...');
    await Scholarship.collection.createIndex({ incomeLimit: 1 });
    await Scholarship.collection.createIndex({ educationLevel: 1 });
    await Scholarship.collection.createIndex({ state: 1 });
    await Scholarship.collection.createIndex({ deadline: 1 });
    await Scholarship.collection.createIndex({ status: 1 });
    await Scholarship.collection.createIndex({ category: 1 });
    await Scholarship.collection.createIndex({ amount: -1 });
    await Scholarship.collection.createIndex({ scholarshipAmount: -1 });
    
    // Compound indexes
    await Scholarship.collection.createIndex({ status: 1, deadline: 1 });
    await Scholarship.collection.createIndex({ status: 1, amount: -1 });
    console.log('✅ Database indexes created');

    // Seed success stories
    await SuccessStory.deleteMany();
    
    const firstScholarship = await Scholarship.findOne();
    const secondScholarship = await Scholarship.findOne().skip(1);
    
    if (firstScholarship && secondScholarship) {
      const sampleStories = [
        {
          studentName: 'Priya Sharma',
          scholarshipId: firstScholarship._id,
          scholarshipName: firstScholarship.title,
          amountWon: firstScholarship.amount,
          year: 2025,
          category: 'General',
          marks10: 95,
          marks12: 92,
          instituteName: 'Delhi Public School',
          strategy: 'Started preparation 3 months early, focused on essay writing, and maintained consistent academic performance.',
          tips: [
            'Start early and don\'t procrastinate',
            'Write a compelling personal essay',
            'Get strong recommendation letters',
            'Proofread everything multiple times'
          ],
          testimonial: 'This scholarship changed my life! The application process was smooth and the support was excellent.',
          verified: true
        },
        {
          studentName: 'Rahul Kumar',
          scholarshipId: secondScholarship._id,
          scholarshipName: secondScholarship.title,
          amountWon: secondScholarship.amount,
          year: 2025,
          category: 'SC',
          marks10: 88,
          marks12: 85,
          instituteName: 'Government College',
          strategy: 'Gathered all documents early, applied online promptly, and followed up regularly with the scholarship office.',
          tips: [
            'Keep all certificates ready',
            'Apply as soon as portal opens',
            'Follow up on application status',
            'Maintain good academic record'
          ],
          testimonial: 'Very helpful for students from economically weaker sections. The process was transparent.',
          verified: true
        }
      ];

      await SuccessStory.insertMany(sampleStories);
      console.log(`🏆 Imported ${sampleStories.length} success stories`);
    }

    console.log('\n✅ Data Import Complete!');
    console.log(`📚 Total Scholarships: ${insertedScholarships.length}`);
    console.log(`💰 Total Scholarship Amount: ₹${insertedScholarships.reduce((sum, s) => sum + s.amount, 0).toLocaleString('en-IN')}`);
    console.log(`📊 Live: ${insertedScholarships.filter(s => s.status === 'live').length}`);
    console.log(`📊 Upcoming: ${insertedScholarships.filter(s => s.status === 'upcoming').length}`);
    console.log(`📊 Expired: ${insertedScholarships.filter(s => s.status === 'expired').length}`);
    
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Scholarship.deleteMany();
    console.log('🗑️  Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}

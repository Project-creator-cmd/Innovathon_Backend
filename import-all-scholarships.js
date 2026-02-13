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

const importAllScholarships = async () => {
  try {
    // Read scholarships.json from root Scholar folder (parent of backend)
    const scholarshipsPath = path.resolve(__dirname, '..', 'scholarships.json');
    console.log(`📂 Reading from: ${scholarshipsPath}`);
    
    // Check if file exists
    if (!fs.existsSync(scholarshipsPath)) {
      console.error(`❌ ERROR: scholarships.json not found at ${scholarshipsPath}`);
      process.exit(1);
    }
    
    // Force fresh read without cache
    const fileContent = fs.readFileSync(scholarshipsPath, { encoding: 'utf-8', flag: 'r' });
    const scholarshipsData = JSON.parse(fileContent);

    console.log(`📚 Found ${scholarshipsData.length} scholarships in JSON file`);
    console.log(`\n📋 Scholarship List:`);
    scholarshipsData.forEach((s, i) => {
      console.log(`   ${i + 1}. ${s.name}`);
    });

    if (scholarshipsData.length < 30) {
      console.error(`\n❌ ERROR: Expected 30+ scholarships but found only ${scholarshipsData.length}`);
      console.error(`Please check the scholarships.json file!`);
      process.exit(1);
    }

    // Clear existing scholarships
    const deleteResult = await Scholarship.deleteMany();
    console.log(`\n🗑️  Cleared ${deleteResult.deletedCount} existing scholarships`);

    // Transform and enhance scholarships
    const enhancedScholarships = scholarshipsData.map((scholarship, index) => {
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
        provider: 'Government of India',
        amount: Number(scholarship.scholarshipAmount) || 0,
        scholarshipAmount: Number(scholarship.scholarshipAmount) || 0,
        
        // Eligibility criteria
        category: scholarship.category || 'All',
        gender: 'All',
        educationLevel: scholarship.educationLevel,
        state: 'All India',
        incomeLimit: Number(scholarship.maxIncome) || 9999999,
        maxIncome: Number(scholarship.maxIncome) || 9999999,
        
        // Dates
        deadline: deadlineDate,
        startDate: startDateDate,
        registrationStartDate: startDateDate,
        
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
        successRate: Math.floor(Math.random() * 30) + 60
      };

      console.log(`✓ [${index + 1}/${scholarshipsData.length}] Processed: ${normalized.title} - ₹${normalized.amount.toLocaleString('en-IN')} - Status: ${normalized.status}`);

      return normalized;
    });

    // Insert scholarships
    console.log(`\n💾 Inserting ${enhancedScholarships.length} scholarships into MongoDB...`);
    const insertedScholarships = await Scholarship.insertMany(enhancedScholarships);
    console.log(`✅ Successfully inserted ${insertedScholarships.length} scholarships into MongoDB`);

    // Verify insertion
    const totalInDB = await Scholarship.countDocuments();
    console.log(`\n🔍 Verification: ${totalInDB} scholarships now in database`);

    if (totalInDB !== scholarshipsData.length) {
      console.error(`\n⚠️  WARNING: Mismatch detected!`);
      console.error(`   JSON file: ${scholarshipsData.length} scholarships`);
      console.error(`   Database: ${totalInDB} scholarships`);
    } else {
      console.log(`✅ Perfect match! All scholarships imported successfully.`);
    }

    // Create indexes for performance
    console.log('\n📊 Creating database indexes...');
    await Scholarship.collection.createIndex({ incomeLimit: 1 });
    await Scholarship.collection.createIndex({ educationLevel: 1 });
    await Scholarship.collection.createIndex({ state: 1 });
    await Scholarship.collection.createIndex({ deadline: 1 });
    await Scholarship.collection.createIndex({ registrationStartDate: 1 });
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

    // Final summary
    const liveCount = await Scholarship.countDocuments({ status: 'live' });
    const upcomingCount = await Scholarship.countDocuments({ status: 'upcoming' });
    const closedCount = await Scholarship.countDocuments({ status: 'closed' });
    const totalAmount = insertedScholarships.reduce((sum, s) => sum + s.amount, 0);

    console.log('\n' + '='.repeat(60));
    console.log('✅ DATA IMPORT COMPLETE!');
    console.log('='.repeat(60));
    console.log(`📚 Total Scholarships: ${totalInDB}`);
    console.log(`💰 Total Scholarship Amount: ₹${totalAmount.toLocaleString('en-IN')}`);
    console.log(`📊 Live: ${liveCount}`);
    console.log(`📊 Upcoming: ${upcomingCount}`);
    console.log(`📊 Closed: ${closedCount}`);
    console.log('='.repeat(60));
    
    process.exit(0);
  } catch (error) {
    console.error(`\n❌ ERROR: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
};

importAllScholarships();

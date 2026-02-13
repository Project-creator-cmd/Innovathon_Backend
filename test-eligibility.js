import dotenv from 'dotenv';
import User from './models/User.js';
import Scholarship from './models/Scholarship.js';
import connectDB from './config/db.js';
import { calculateEligibilityScore, isEligibleForScholarship } from './utils/eligibilityService.js';

dotenv.config();
connectDB();

const testEligibility = async () => {
  try {
    console.log('\n🔍 Testing Eligibility Logic with Simplified Education Levels\n');

    // Get all scholarships
    const scholarships = await Scholarship.find({});
    console.log(`📚 Total Scholarships in DB: ${scholarships.length}\n`);

    // Test scenarios with simplified education levels
    const testCases = [
      {
        name: 'Undergraduate Student (Simplified)',
        familyIncome: 200000,
        category: 'SC',
        educationLevel: 'Undergraduate',
        domicileState: 'Telangana',
        gpa10: 85,
        gpa12: 88
      },
      {
        name: 'Postgraduate Student (Simplified)',
        familyIncome: 500000,
        category: 'General',
        educationLevel: 'Postgraduate',
        domicileState: 'Karnataka',
        gpa10: 90,
        gpa12: 92
      },
      {
        name: 'Diploma Student',
        familyIncome: 350000,
        category: 'OBC',
        educationLevel: 'Diploma',
        domicileState: 'Maharashtra',
        gpa10: 75,
        gpa12: 78
      },
      {
        name: 'Intermediate Student',
        familyIncome: 300000,
        category: 'General',
        educationLevel: 'Intermediate 2nd Year',
        domicileState: 'Andhra Pradesh',
        gpa10: 80,
        gpa12: 0
      },
      {
        name: '10th Class Student',
        familyIncome: 250000,
        category: 'ST',
        educationLevel: '10th Class',
        domicileState: 'Tamil Nadu',
        gpa10: 70,
        gpa12: 0
      }
    ];

    for (const testCase of testCases) {
      console.log(`\n👤 Test Case: ${testCase.name}`);
      console.log(`   Income: ₹${testCase.familyIncome.toLocaleString('en-IN')}`);
      console.log(`   Category: ${testCase.category}`);
      console.log(`   Education: ${testCase.educationLevel}`);
      console.log(`   State: ${testCase.domicileState}`);
      console.log(`\n   Eligible Scholarships (using NEW eligibility logic):`);

      const eligible = [];
      
      scholarships.forEach(scholarship => {
        const result = calculateEligibilityScore(testCase, scholarship);
        if (result.isEligible) {
          eligible.push({
            scholarship,
            score: result.score,
            reasons: result.reasons
          });
        }
      });

      // Sort by score
      eligible.sort((a, b) => b.score - a.score);

      if (eligible.length === 0) {
        console.log(`   ❌ No eligible scholarships found`);
      } else {
        eligible.slice(0, 5).forEach((item, i) => {
          const s = item.scholarship;
          console.log(`\n   ${i + 1}. ${s.name}`);
          console.log(`      Match Score: ${item.score}%`);
          console.log(`      Amount: ₹${s.scholarshipAmount.toLocaleString('en-IN')}`);
          console.log(`      Required: ${s.category} | ${s.educationLevel}`);
          console.log(`      Reasons:`);
          item.reasons.forEach(reason => {
            console.log(`        ${reason}`);
          });
        });
      }
      console.log(`\n   ✅ Total Eligible: ${eligible.length}`);
      
      // Also test the lean function
      const leanEligible = scholarships.filter(s => isEligibleForScholarship(testCase, s));
      console.log(`   ✅ Lean Function Result: ${leanEligible.length} eligible`);
    }

    console.log('\n✨ Test Complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testEligibility();

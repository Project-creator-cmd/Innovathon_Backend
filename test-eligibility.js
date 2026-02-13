import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Scholarship from './models/Scholarship.js';
import connectDB from './config/db.js';

dotenv.config();
connectDB();

const testEligibility = async () => {
  try {
    console.log('\n🔍 Testing Eligibility Logic\n');

    // Get all scholarships
    const scholarships = await Scholarship.find({});
    console.log(`📚 Total Scholarships in DB: ${scholarships.length}\n`);

    // Test scenarios
    const testCases = [
      {
        name: 'Low Income SC Student',
        annualIncome: 200000,
        category: 'SC',
        educationLevel: 'Undergraduate'
      },
      {
        name: 'General Category Student',
        annualIncome: 500000,
        category: 'General',
        educationLevel: 'Undergraduate'
      },
      {
        name: 'OBC Student',
        annualIncome: 350000,
        category: 'OBC',
        educationLevel: 'Undergraduate'
      },
      {
        name: 'Postgraduate Student',
        annualIncome: 600000,
        category: 'General',
        educationLevel: 'Postgraduate'
      }
    ];

    for (const testCase of testCases) {
      console.log(`\n👤 Test Case: ${testCase.name}`);
      console.log(`   Income: ₹${testCase.annualIncome.toLocaleString('en-IN')}`);
      console.log(`   Category: ${testCase.category}`);
      console.log(`   Education: ${testCase.educationLevel}`);
      console.log(`\n   Eligible Scholarships:`);

      const eligible = scholarships.filter(scholarship => {
        const incomeEligible = testCase.annualIncome <= scholarship.maxIncome;
        const categoryEligible = 
          scholarship.category === 'General' || 
          scholarship.category === testCase.category ||
          testCase.category === 'General';
        const educationEligible = scholarship.educationLevel === testCase.educationLevel;

        return incomeEligible && categoryEligible && educationEligible;
      });

      if (eligible.length === 0) {
        console.log(`   ❌ No eligible scholarships found`);
      } else {
        eligible.forEach((s, i) => {
          console.log(`   ${i + 1}. ${s.name}`);
          console.log(`      Amount: ₹${s.scholarshipAmount.toLocaleString('en-IN')}`);
          console.log(`      Category: ${s.category}, Max Income: ₹${s.maxIncome.toLocaleString('en-IN')}`);
        });
      }
      console.log(`   ✅ Total Eligible: ${eligible.length}`);
    }

    console.log('\n✨ Test Complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

testEligibility();

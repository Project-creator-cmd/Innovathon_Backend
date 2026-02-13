import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Scholarship from './models/Scholarship.js';
import SuccessStory from './models/SuccessStory.js';

dotenv.config();

const verifyImport = async () => {
  try {
    await connectDB();
    
    console.log('🔍 Verifying Database Import...\n');
    
    // Check scholarships
    const totalScholarships = await Scholarship.countDocuments();
    const liveScholarships = await Scholarship.countDocuments({ status: 'live' });
    const upcomingScholarships = await Scholarship.countDocuments({ status: 'upcoming' });
    const expiredScholarships = await Scholarship.countDocuments({ status: 'expired' });
    
    console.log('📊 SCHOLARSHIP STATISTICS:');
    console.log(`   Total: ${totalScholarships}`);
    console.log(`   Live: ${liveScholarships}`);
    console.log(`   Upcoming: ${upcomingScholarships}`);
    console.log(`   Expired: ${expiredScholarships}\n`);
    
    // Check for NaN amounts
    const scholarshipsWithAmount = await Scholarship.find({ amount: { $exists: true, $ne: null } });
    const nanAmounts = scholarshipsWithAmount.filter(s => isNaN(s.amount) || s.amount === 0);
    
    if (nanAmounts.length > 0) {
      console.log('⚠️  WARNING: Found scholarships with invalid amounts:');
      nanAmounts.forEach(s => {
        console.log(`   - ${s.title}: ₹${s.amount}`);
      });
      console.log('');
    } else {
      console.log('✅ All scholarship amounts are valid numbers\n');
    }
    
    // Show sample scholarships
    console.log('📚 SAMPLE SCHOLARSHIPS:');
    const samples = await Scholarship.find().limit(3);
    samples.forEach(s => {
      console.log(`\n   Title: ${s.title}`);
      console.log(`   Amount: ₹${s.amount.toLocaleString('en-IN')}`);
      console.log(`   Status: ${s.status}`);
      console.log(`   Deadline: ${s.deadline.toLocaleDateString('en-IN')}`);
      console.log(`   Income Limit: ₹${s.incomeLimit.toLocaleString('en-IN')}`);
      console.log(`   Education Level: ${s.educationLevel}`);
      console.log(`   Trust Score: ${s.trustScore}%`);
    });
    
    // Check success stories
    const totalStories = await SuccessStory.countDocuments();
    console.log(`\n\n🏆 SUCCESS STORIES: ${totalStories} imported`);
    
    // Check indexes
    const indexes = await Scholarship.collection.getIndexes();
    console.log(`\n📑 DATABASE INDEXES: ${Object.keys(indexes).length} indexes created`);
    console.log('   Indexes:', Object.keys(indexes).join(', '));
    
    // Calculate total scholarship value
    const allScholarships = await Scholarship.find();
    const totalValue = allScholarships.reduce((sum, s) => sum + (s.amount || 0), 0);
    console.log(`\n💰 TOTAL SCHOLARSHIP VALUE: ₹${totalValue.toLocaleString('en-IN')}`);
    
    // Check for closing soon scholarships
    const today = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(today.getDate() + 7);
    
    const closingSoon = await Scholarship.countDocuments({
      deadline: { $gte: today, $lte: sevenDaysLater },
      status: 'live'
    });
    console.log(`\n⏰ CLOSING SOON (≤7 days): ${closingSoon} scholarships`);
    
    // Check high amount scholarships
    const highAmount = await Scholarship.countDocuments({
      amount: { $gte: 50000 },
      status: 'live'
    });
    console.log(`💎 HIGH AMOUNT (≥₹50,000): ${highAmount} scholarships`);
    
    console.log('\n✅ VERIFICATION COMPLETE!\n');
    
    // Final checklist
    console.log('📋 CHECKLIST:');
    console.log(`   ${totalScholarships === 15 ? '✅' : '❌'} 15 scholarships imported`);
    console.log(`   ${nanAmounts.length === 0 ? '✅' : '❌'} All amounts are valid`);
    console.log(`   ${totalStories >= 2 ? '✅' : '❌'} Success stories imported`);
    console.log(`   ${Object.keys(indexes).length >= 8 ? '✅' : '❌'} Database indexes created`);
    console.log(`   ${liveScholarships > 0 ? '✅' : '❌'} Live scholarships available`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

verifyImport();

import ChatMessage from '../models/ChatMessage.js';
import Scholarship from '../models/Scholarship.js';
import User from '../models/User.js';

// Knowledge Base - Predefined Q&A Patterns
const knowledgeBase = [
  // Eligibility & Discovery
  {
    patterns: ['what scholarships', 'can i apply', 'apply for right now', 'available scholarships', 'which scholarships'],
    response: (user) => `Several scholarships are open depending on your profile. Popular ongoing ones include PM Scholarship Scheme, National Means-cum-Merit Scholarship, and state-level post-matric scholarships.\n\n📋 Your Profile:\n• Education: ${user.educationLevel}\n• Category: ${user.category}\n• Income: ₹${(user.familyIncome || user.annualIncome).toLocaleString('en-IN')}\n• State: ${user.state || user.domicileState}\n\nLet me find personalized matches for you...`,
    intent: 'recommendation',
    fetchScholarships: true
  },
  {
    patterns: ['family income', 'income above', 'income is', 'lakhs income', '8 lakhs', 'high income'],
    response: (user) => {
      const income = user.familyIncome || user.annualIncome;
      if (income > 800000) {
        return `Many merit-based scholarships (like INSPIRE or some private ones) have no strict income limit, but need-based/government schemes (e.g., NSP Post-Matric) usually cap at ₹2.5–8 lakhs.\n\n💡 Your income: ₹${income.toLocaleString('en-IN')}\n\nGood news! You can still apply for:\n• Merit-based scholarships (no income cap)\n• Private scholarships (Reliance, Tata, etc.)\n• Corporate scholarships\n• International scholarships\n\nLet me show you suitable options...`;
      }
      return `Your family income of ₹${income.toLocaleString('en-IN')} qualifies you for most government and private scholarships! Most schemes have income limits between ₹2.5-8 lakhs, and you're well within range.\n\nLet me find matching scholarships...`;
    },
    intent: 'eligibility',
    fetchScholarships: true
  },
  {
    patterns: ['80%', '80 percent', 'high marks', 'good marks', 'merit scholarship', 'marks in 12th'],
    response: (user) => `Yes — options like CBSE Merit Scholarship, state merit scholarships, or private ones (Reliance Foundation, Tata Trusts) often require 80%+.\n\n📊 Your Academic Profile:\n• Class 10: ${user.gpa10 || 'Not provided'}%\n• Class 12: ${user.gpa12 || 'Not provided'}%\n\nWith strong academics, you're eligible for premium merit-based scholarships! Let me find the best matches...`,
    intent: 'recommendation',
    fetchScholarships: true
  },
  {
    patterns: ['for girls', 'female students', 'women scholarship', 'girl student', 'girls in telangana', 'girls in'],
    response: (user) => {
      const state = user.state || user.domicileState || 'your state';
      return `In ${state}, check Mahila Samriddhi Yojana, Chief Minister's Overseas Scholarship for Girls, or national ones like Pragati (AICTE for girls in technical courses). Many give preference or extra benefits to female students.\n\n${user.gender === 'Female' ? '✨ Great! As a female student, you have access to exclusive scholarships.' : '💡 Tip: Share this with female students in your network!'}\n\nLet me find scholarships with preference for girls...`;
    },
    intent: 'recommendation',
    fetchScholarships: true
  },

  // Application Process & Portal-Specific
  {
    patterns: ['how do i apply', 'how to apply', 'application process', 'apply on scholarsync', 'apply for scholarship'],
    response: () => `📝 How to apply for a scholarship on ScholarSync:\n\n1️⃣ Log in to your account (you're already logged in!)\n2️⃣ Go to 'Find Scholarships' and filter by eligibility\n3️⃣ Click 'Apply Now' on a matching scholarship\n4️⃣ Fill the form, upload docs (marksheets, income certificate, etc.)\n5️⃣ Submit and track status in 'My Applications'\n\n💡 Pro Tip: Use the Document Manager to upload all documents once and reuse them for multiple applications!`,
    intent: 'general'
  },
  {
    patterns: ['what documents', 'documents needed', 'documents required', 'upload documents', 'which documents'],
    response: () => `📄 Common documents needed for most scholarships:\n\n✅ Essential:\n• Aadhaar card\n• Income certificate (valid for current year)\n• Caste certificate (if applicable)\n• Previous marksheets (Class X & XII)\n• Bank passbook/cancelled cheque\n• Domicile certificate\n• Passport size photo\n\n📋 Sometimes Required:\n• Essays or Statement of Purpose\n• Recommendation letters\n• Fee receipts\n• Admission proof\n\n💡 Tip: Check the specific scholarship page for the exact list. Upload docs in Document Manager to check readiness!`,
    intent: 'document'
  },
  {
    patterns: ['multiple scholarships', 'apply to many', 'how many scholarships', 'apply for multiple', 'several scholarships'],
    response: () => `Yes, most allow it! Many students apply to 5–10 scholarships to maximize chances. Just ensure you meet each one's rules (some restrict combining government scholarships).\n\n✅ ScholarSync Benefits:\n• Track all applications in one place\n• Reuse uploaded documents\n• Get deadline reminders\n• See application status\n\n💡 Strategy: Apply to a mix of high-value (competitive) and moderate-value (better chances) scholarships!`,
    intent: 'general'
  },
  {
    patterns: ['application rejected', 'got rejected', 'rejection reason', 'why rejected', 'application denied'],
    response: () => `Common reasons for rejection:\n\n❌ Incomplete documents\n❌ Not meeting eligibility (income/GPA/category)\n❌ Late submission (after deadline)\n❌ Errors in application form\n❌ Invalid certificates\n\n✅ What to do:\n1. Check the rejection reason in your dashboard\n2. Fix the issues mentioned\n3. Re-apply for open scholarships\n4. Appeal if the scholarship allows it\n\n💡 Tip: Double-check eligibility criteria before applying to avoid rejections!`,
    intent: 'general'
  },

  // Deadlines, Status & Renewals
  {
    patterns: ['upcoming deadlines', 'deadline soon', 'closing soon', 'when is deadline', 'scholarship deadlines'],
    response: () => `⏰ Key upcoming deadlines:\n\n• NSP (National Scholarship Portal): Dec–Jan for fresh applications, Oct–Nov for renewals\n• State scholarships: Vary by state (Telangana usually Nov–Feb)\n• Private scholarships: Year-round, check individual deadlines\n\n💡 Check the 'Closing Soon' section in your dashboard for personalized deadline alerts!\n\nLet me show you scholarships closing within 30 days...`,
    intent: 'deadline',
    fetchScholarships: true
  },
  {
    patterns: ['renew scholarship', 'renewal process', 'how to renew', 'renew for next year', 'scholarship renewal'],
    response: () => `🔄 How to renew your scholarship:\n\n1️⃣ Log in → Go to 'Renewals' section\n2️⃣ Submit current year documents:\n   • Latest marksheet\n   • Attendance proof\n   • Updated income certificate (if required)\n3️⃣ Ensure you meet progress criteria (usually 60%+ marks)\n4️⃣ Submit before the renewal deadline\n\n✅ Most scholarships renew automatically if you:\n• Maintain required attendance (75%+)\n• Score minimum marks (60%+)\n• Continue in same course\n\n⚠️ Important: Renewal deadlines are usually earlier than fresh applications!`,
    intent: 'general'
  },

  // Funding & Benefits
  {
    patterns: ['how much money', 'scholarship amount', 'how much will i get', 'money from scholarship', 'scholarship value'],
    response: () => `💰 Scholarship amounts vary widely:\n\n🏛️ Government Scholarships:\n• Post-Matric: ₹5,000–20,000/year + tuition\n• Pre-Matric: ₹3,000–10,000/year\n• Merit-based: ₹10,000–50,000/year\n\n🌟 Merit Scholarships:\n• INSPIRE: ₹80,000/year\n• KVPY: ₹5,000–7,000/month\n• State Merit: ₹10,000–50,000/year\n\n🏢 Private Scholarships:\n• Reliance Foundation: Up to full tuition\n• Tata Trusts: ₹50,000–2,00,000/year\n• Corporate: Varies widely\n\n💡 Check each scholarship's 'Benefits' tab for exact amounts. Let me show you high-value options...`,
    intent: 'recommendation',
    fetchScholarships: true
  },
  {
    patterns: ['cover hostel', 'cover books', 'tuition only', 'what is covered', 'scholarship coverage', 'includes hostel'],
    response: () => `📚 Scholarship coverage varies:\n\n✅ Tuition Only:\n• Most government scholarships\n• Some merit scholarships\n\n✅ Tuition + Maintenance:\n• Post-Matric scholarships (includes hostel/food allowance)\n• Central sector schemes\n• Amount: ₹1,000–5,000/month for maintenance\n\n✅ Fully Funded (Everything!):\n• Top national scholarships\n• International scholarships\n• Includes: Tuition + Hostel + Books + Travel + Living costs\n\n💡 Always read the 'Coverage Details' section on each scholarship page to know exactly what's included!`,
    intent: 'general'
  },

  // Personalized & Specific
  {
    patterns: ['b.tech', 'computer science', 'engineering student', 'cs student', 'btech student'],
    response: (user) => `Good matches for B.Tech/Computer Science students:\n\n🎓 Technical Scholarships:\n• State ePASS Post-Matric\n• AICTE Pragati/Saksham\n• Google Scholarships for CS\n• Microsoft Scholarship\n• Reliance Dhirubhai Fellowship\n\n🏛️ Government:\n• PM Young Achievers\n• JNTU scholarships (if applicable)\n• NSP Post-Matric\n\n💡 Your profile (${user.educationLevel}, ${user.category}) looks strong! Let me find exact matches...`,
    intent: 'recommendation',
    fetchScholarships: true
  },
  {
    patterns: ['without essay', 'no essay', 'no interview', 'easy application', 'simple application'],
    response: () => `Yes — many merit/government scholarships are based only on marks and income, no essays needed!\n\n✅ No Essay Required:\n• NSP Pre-Matric & Post-Matric\n• Most state scholarships\n• Merit-based government schemes\n• Some corporate scholarships\n\n📝 Essay Required:\n• Most private scholarships\n• International scholarships\n• Competitive fellowships\n\n💡 Tip: Government scholarships are usually simpler (just forms + documents). Private ones often need essays but offer higher amounts!`,
    intent: 'general'
  },
  {
    patterns: ['what is nsp', 'nsp portal', 'national scholarship portal', 'difference between nsp', 'nsp vs scholarsync'],
    response: () => `🏛️ NSP (National Scholarship Portal) is the official government website for central and state scholarship schemes.\n\n🆚 NSP vs ScholarSync:\n\n📱 ScholarSync:\n• Discovers NSP + private + international scholarships\n• Personalized matching based on your profile\n• Deadline reminders & notifications\n• Document manager\n• Application tracking in one place\n• AI chatbot assistance\n• Success stories & tips\n\n🏛️ NSP:\n• Official portal for government schemes only\n• Required for government scholarship applications\n• Direct submission to government\n\n💡 Best Strategy: Use ScholarSync to discover opportunities, then apply through NSP for government scholarships and direct links for private ones!`,
    intent: 'general'
  }
];

// Pattern matching function
const findMatchingPattern = (message) => {
  const lowerMessage = message.toLowerCase();
  
  for (const item of knowledgeBase) {
    for (const pattern of item.patterns) {
      if (lowerMessage.includes(pattern)) {
        return item;
      }
    }
  }
  
  return null;
};

// Simple AI chat logic for scholarship recommendations
const generateAIResponse = async (message, user) => {
  const lowerMessage = message.toLowerCase();
  
  // Check knowledge base first
  const matchedPattern = findMatchingPattern(message);
  
  if (matchedPattern) {
    const response = typeof matchedPattern.response === 'function' 
      ? matchedPattern.response(user) 
      : matchedPattern.response;
    
    let recommendedScholarships = [];
    
    // Fetch scholarships if needed
    if (matchedPattern.fetchScholarships) {
      if (matchedPattern.intent === 'deadline') {
        // Fetch closing soon scholarships
        const today = new Date();
        const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        
        const scholarships = await Scholarship.find({
          deadline: { $gte: today, $lte: thirtyDaysFromNow },
          status: 'live'
        }).sort({ deadline: 1 }).limit(5).lean();
        
        recommendedScholarships = scholarships;
      } else {
        // Fetch eligible scholarships
        const scholarships = await Scholarship.find({
          maxIncome: { $gte: user.familyIncome || user.annualIncome },
          status: 'live'
        }).sort({ scholarshipAmount: -1 }).limit(5).lean();
        
        recommendedScholarships = scholarships;
      }
    }
    
    return {
      response,
      intent: matchedPattern.intent,
      recommendedScholarships: recommendedScholarships.map(s => s._id)
    };
  }
  
  // Fallback to original logic
  let intent = 'general';
  let response = '';
  let recommendedScholarships = [];

  // Query for recommendations
  if (lowerMessage.includes('apply') || lowerMessage.includes('eligible') || lowerMessage.includes('recommend')) {
    intent = 'recommendation';
    
    // Find eligible scholarships
    const scholarships = await Scholarship.find({
      maxIncome: { $gte: user.familyIncome || user.annualIncome },
      status: 'live'
    }).sort({ scholarshipAmount: -1 }).limit(5).lean();

    recommendedScholarships = scholarships.map(s => s._id);

    response = `Based on your profile (${user.category}, ${user.educationLevel}, Income: ₹${(user.familyIncome || user.annualIncome).toLocaleString('en-IN')}), here are scholarships you can apply for:\n\n`;
    
    scholarships.forEach((s, i) => {
      response += `${i + 1}. ${s.name || s.title}\n`;
      response += `   Amount: ₹${s.scholarshipAmount.toLocaleString('en-IN')}\n`;
      response += `   Deadline: ${new Date(s.deadline).toLocaleDateString('en-IN')}\n\n`;
    });

    response += `💡 Tips:\n`;
    response += `- Start with scholarships closing soon\n`;
    response += `- Prepare all required documents in advance\n`;
    response += `- Apply to multiple scholarships to increase chances`;
  }
  // Deadline queries
  else if (lowerMessage.includes('deadline') || lowerMessage.includes('closing')) {
    intent = 'deadline';
    
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const closingScholarships = await Scholarship.find({
      deadline: {
        $gte: today,
        $lte: thirtyDaysFromNow
      },
      status: 'live'
    }).sort({ deadline: 1 }).lean();

    recommendedScholarships = closingScholarships.map(s => s._id);

    response = `⏰ Scholarships closing soon:\n\n`;
    
    closingScholarships.forEach((s, i) => {
      const daysLeft = Math.ceil((new Date(s.deadline) - today) / (1000 * 60 * 60 * 24));
      response += `${i + 1}. ${s.name || s.title}\n`;
      response += `   Deadline: ${new Date(s.deadline).toLocaleDateString('en-IN')} (${daysLeft} days left)\n`;
      response += `   Amount: ₹${s.scholarshipAmount.toLocaleString('en-IN')}\n\n`;
    });

    response += `⚡ Act fast! These deadlines are approaching.`;
  }
  // Document queries
  else if (lowerMessage.includes('document') || lowerMessage.includes('paper') || lowerMessage.includes('certificate')) {
    intent = 'document';
    
    response = `📄 Common documents needed for scholarships:\n\n`;
    response += `1. Aadhaar Card\n`;
    response += `2. Income Certificate (valid for current year)\n`;
    response += `3. Caste Certificate (if applicable)\n`;
    response += `4. Academic Transcripts (Class X & XII)\n`;
    response += `5. Bank Account Details\n`;
    response += `6. Passport Size Photos\n`;
    response += `7. Domicile Certificate\n\n`;
    response += `💡 Tip: Upload documents in the Document Manager to check readiness for each scholarship!`;
  }
  // General greeting
  else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    response = `👋 Hello! I'm your Scholarship Assistant.\n\n`;
    response += `I can help you with:\n`;
    response += `- Finding eligible scholarships\n`;
    response += `- Checking deadlines\n`;
    response += `- Document requirements\n`;
    response += `- Application tips\n`;
    response += `- Renewal process\n`;
    response += `- Scholarship amounts & coverage\n\n`;
    response += `Try asking: "What scholarships can I apply for?" or "Show me closing deadlines"`;
  }
  // Default response
  else {
    response = `I'm here to help you find scholarships! You can ask me:\n\n`;
    response += `- "What scholarships can I apply for?"\n`;
    response += `- "Show me scholarships closing soon"\n`;
    response += `- "What documents do I need?"\n`;
    response += `- "Am I eligible for scholarships?"\n`;
    response += `- "Show me high-value scholarships"\n`;
    response += `- "How do I apply on ScholarSync?"\n`;
    response += `- "Can I apply for multiple scholarships?"\n`;
    response += `- "How much money will I get?"\n\n`;
    response += `Feel free to ask anything about scholarships!`;
  }

  return { response, intent, recommendedScholarships };
};

// @desc    Send chat message
// @route   POST /api/chat
// @access  Private
export const sendChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const user = await User.findById(req.user._id);

    const { response, intent, recommendedScholarships } = await generateAIResponse(message, user);

    const chatMessage = await ChatMessage.create({
      userId: req.user._id,
      message,
      response,
      intent,
      scholarshipsRecommended: recommendedScholarships
    });

    await chatMessage.populate('scholarshipsRecommended');

    res.json(chatMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get chat history
// @route   GET /api/chat/history
// @access  Private
export const getChatHistory = async (req, res) => {
  try {
    const messages = await ChatMessage.find({ userId: req.user._id })
      .populate('scholarshipsRecommended')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

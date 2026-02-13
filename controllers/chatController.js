import ChatMessage from '../models/ChatMessage.js';
import Scholarship from '../models/Scholarship.js';
import User from '../models/User.js';

// Simple AI chat logic for scholarship recommendations
const generateAIResponse = async (message, user) => {
  const lowerMessage = message.toLowerCase();
  
  // Detect intent
  let intent = 'general';
  let response = '';
  let recommendedScholarships = [];

  // Query for recommendations
  if (lowerMessage.includes('apply') || lowerMessage.includes('eligible') || lowerMessage.includes('recommend')) {
    intent = 'recommendation';
    
    // Find eligible scholarships
    const scholarships = await Scholarship.find({
      maxIncome: { $gte: user.annualIncome },
      $or: [
        { category: user.category },
        { category: 'General' }
      ],
      educationLevel: user.educationLevel
    }).limit(5);

    recommendedScholarships = scholarships.map(s => s._id);

    response = `Based on your profile (${user.category}, ${user.educationLevel}, Income: ₹${user.annualIncome.toLocaleString()}), here are scholarships you can apply for:\n\n`;
    
    scholarships.forEach((s, i) => {
      response += `${i + 1}. ${s.name}\n`;
      response += `   Amount: ₹${s.scholarshipAmount.toLocaleString()}\n`;
      response += `   Deadline: ${new Date(s.deadline).toLocaleDateString()}\n\n`;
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
      maxIncome: { $gte: user.annualIncome },
      $or: [
        { category: user.category },
        { category: 'General' }
      ]
    }).sort({ deadline: 1 });

    recommendedScholarships = closingScholarships.map(s => s._id);

    response = `⏰ Scholarships closing soon:\n\n`;
    
    closingScholarships.forEach((s, i) => {
      const daysLeft = Math.ceil((new Date(s.deadline) - today) / (1000 * 60 * 60 * 24));
      response += `${i + 1}. ${s.name}\n`;
      response += `   Deadline: ${new Date(s.deadline).toLocaleDateString()} (${daysLeft} days left)\n`;
      response += `   Amount: ₹${s.scholarshipAmount.toLocaleString()}\n\n`;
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
  // Eligibility queries
  else if (lowerMessage.includes('eligible') || lowerMessage.includes('qualify')) {
    intent = 'eligibility';
    
    response = `✅ Your Eligibility Profile:\n\n`;
    response += `Category: ${user.category}\n`;
    response += `Education: ${user.educationLevel}\n`;
    response += `Annual Income: ₹${user.annualIncome.toLocaleString()}\n`;
    response += `State: ${user.state}\n\n`;
    response += `You're eligible for scholarships that match:\n`;
    response += `- Your category (${user.category}) or General category\n`;
    response += `- Your education level (${user.educationLevel})\n`;
    response += `- Income limit above ₹${user.annualIncome.toLocaleString()}\n\n`;
    response += `💡 Check the "Eligible Scholarships" section in your dashboard!`;
  }
  // High amount queries
  else if (lowerMessage.includes('high') || lowerMessage.includes('maximum') || lowerMessage.includes('most')) {
    intent = 'recommendation';
    
    const highAmountScholarships = await Scholarship.find({
      scholarshipAmount: { $gte: 50000 },
      maxIncome: { $gte: user.annualIncome },
      $or: [
        { category: user.category },
        { category: 'General' }
      ]
    }).sort({ scholarshipAmount: -1 }).limit(5);

    recommendedScholarships = highAmountScholarships.map(s => s._id);

    response = `💰 High-value scholarships for you:\n\n`;
    
    highAmountScholarships.forEach((s, i) => {
      response += `${i + 1}. ${s.name}\n`;
      response += `   Amount: ₹${s.scholarshipAmount.toLocaleString()}\n`;
      response += `   Deadline: ${new Date(s.deadline).toLocaleDateString()}\n\n`;
    });
  }
  // General greeting
  else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    response = `👋 Hello! I'm your Scholarship Assistant.\n\n`;
    response += `I can help you with:\n`;
    response += `- Finding eligible scholarships\n`;
    response += `- Checking deadlines\n`;
    response += `- Document requirements\n`;
    response += `- Application tips\n\n`;
    response += `Try asking: "What scholarships can I apply for?" or "Show me closing deadlines"`;
  }
  // Default response
  else {
    response = `I'm here to help you find scholarships! You can ask me:\n\n`;
    response += `- "What scholarships can I apply for?"\n`;
    response += `- "Show me scholarships closing soon"\n`;
    response += `- "What documents do I need?"\n`;
    response += `- "Am I eligible for scholarships?"\n`;
    response += `- "Show me high-value scholarships"\n\n`;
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

# ScholarSync Setup Instructions

## Step-by-Step Setup Guide

### 1. Install MongoDB
Make sure MongoDB is installed and running on your system.

**Windows:**
- Download from https://www.mongodb.com/try/download/community
- Install and start MongoDB service
- Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file (already created, verify settings)
# Make sure MONGODB_URI points to your MongoDB instance

# Seed the database with scholarships
npm run seed

# You should see: ✅ Data Imported Successfully!
# 📚 Imported 15 scholarships

# Start the backend server
npm run dev

# Server should start on http://localhost:5000
```

### 3. Frontend Setup

Open a NEW terminal window:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev

# Frontend should start on http://localhost:3000
```

### 4. Test the Application

1. Open browser to http://localhost:3000
2. Click "Get Started" or "Sign Up"
3. Fill in the 2-step signup form with test data:

**Step 1:**
- Name: Test User
- Email: test@example.com
- Password: test123
- Age: 20
- Gender: Male

**Step 2:**
- State: Maharashtra
- Category: General (or SC/OBC/etc.)
- Annual Income: 300000 (₹3 lakh)
- Education Level: Undergraduate
- Institute Name: Test College
- Class 10%: 85
- Class 12%: 90
- Guardian Occupation: Teacher

4. After signup, you'll be redirected to the dashboard
5. Click "Eligible" in the sidebar to see scholarships you qualify for

### 5. Understanding Eligibility Logic

A scholarship is eligible for a student if ALL these conditions are met:

1. **Income Check**: `student.annualIncome <= scholarship.maxIncome`
2. **Category Check**: 
   - Scholarship category is "General" (open to all), OR
   - Scholarship category matches student's category, OR
   - Student category is "General"
3. **Education Level Check**: `student.educationLevel === scholarship.educationLevel`

### 6. Testing Different Scenarios

**Test Case 1: Low Income Student**
- Annual Income: 100000 (₹1 lakh)
- Category: EWS
- Education: Undergraduate
- Should see: Post Matric Scholarship for EWS, SC/ST National Scholarship, etc.

**Test Case 2: General Category Student**
- Annual Income: 500000 (₹5 lakh)
- Category: General
- Education: Undergraduate
- Should see: National Merit, State Merit, Single Girl Child, etc.

**Test Case 3: Postgraduate Student**
- Annual Income: 700000 (₹7 lakh)
- Category: General
- Education: Postgraduate
- Should see: Women Empowerment, Research Fellowship

### 7. Troubleshooting

**Problem: No scholarships showing**
- Check if seed script ran successfully
- Verify MongoDB is running: `mongosh` or `mongo`
- Check database: `use scholarsync` then `db.scholarships.find()`

**Problem: Profile not updating**
- Check browser console for errors
- Verify backend is running on port 5000
- Check network tab in browser DevTools

**Problem: Not seeing eligible scholarships**
- Verify your profile data (especially income, category, education level)
- Check that values match scholarship criteria
- Try different filter combinations

**Problem: Cannot login after signup**
- Clear browser localStorage
- Try signup with a different email
- Check backend console for errors

### 8. Database Commands

To check your data in MongoDB:

```bash
# Connect to MongoDB
mongosh

# Switch to scholarsync database
use scholarsync

# View all scholarships
db.scholarships.find().pretty()

# View all users
db.users.find().pretty()

# Count scholarships
db.scholarships.countDocuments()

# Find scholarships by category
db.scholarships.find({ category: "General" })

# Find scholarships by education level
db.scholarships.find({ educationLevel: "Undergraduate" })

# Clear all data and re-seed
db.scholarships.deleteMany({})
db.users.deleteMany({})
# Then run: npm run seed
```

### 9. API Testing with curl

Test the API endpoints:

```bash
# Health check
curl http://localhost:5000/

# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "age": 20,
    "gender": "Male",
    "state": "Maharashtra",
    "category": "General",
    "annualIncome": 300000,
    "educationLevel": "Undergraduate",
    "instituteName": "Test College"
  }'

# Login (save the token from response)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'

# Get eligible scholarships (replace YOUR_TOKEN)
curl http://localhost:5000/api/scholarships/eligible \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 10. Common Issues and Solutions

**Issue: Port already in use**
```bash
# Kill process on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

**Issue: MongoDB connection error**
- Check if MongoDB is running
- Verify MONGODB_URI in .env file
- Try: `mongodb://127.0.0.1:27017/scholarsync` instead of localhost

**Issue: CORS errors**
- Backend already has CORS enabled
- Make sure both servers are running
- Check proxy settings in vite.config.js

### 11. Production Deployment Tips

Before deploying:
1. Change JWT_SECRET in .env to a strong random string
2. Set NODE_ENV=production
3. Use MongoDB Atlas for cloud database
4. Build frontend: `npm run build`
5. Serve frontend build folder with backend
6. Use environment variables for all sensitive data
7. Enable HTTPS
8. Add rate limiting and security headers

### 12. Next Steps

- Add more scholarships to scholarships.json
- Implement email notifications
- Add search and filter functionality
- Create admin panel for managing scholarships
- Add application tracking
- Implement document upload feature

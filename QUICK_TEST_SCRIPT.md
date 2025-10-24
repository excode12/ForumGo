# 🚀 Quick Test Script - ForumGo_Pro

## ⚡ **5-MINUTE QUICK TEST**

Follow this script to quickly verify your app is working correctly:

### **STEP 1: App Launch (30 seconds)**
- [ ] Open Expo Go on your phone
- [ ] Scan QR code from terminal
- [ ] App loads with ForumGo_Pro splash screen
- [ ] Navigate to main app (4 tabs visible)

### **STEP 2: User Registration (1 minute)**
- [ ] Tap "Register" button
- [ ] Fill form:
  - Email: `test@example.com`
  - Password: `password123`
  - Username: `testuser`
  - Organization: `Test Org`
- [ ] Submit registration
- [ ] Verify success and auto-login

### **STEP 3: Create Test Survey (2 minutes)**
- [ ] Go to "Surveys" tab
- [ ] Tap "Create New Survey"
- [ ] Fill survey details:
  - Title: "Quick Test Survey"
  - Description: "Testing app functionality"
  - Category: "Test"
- [ ] Add 3 questions:
  - Short Answer: "What is your name?"
  - Multiple Choice: "Age?" (18-25, 26-35, 36+)
  - Rating: "Rate this app" (1-5 stars)
- [ ] Save and publish survey

### **STEP 4: Test Survey Taking (1 minute)**
- [ ] Find published survey
- [ ] Tap "Take Survey"
- [ ] Answer all questions
- [ ] Submit response
- [ ] Verify success message

### **STEP 5: Verify Firebase (30 seconds)**
- [ ] Open Firebase Console: https://console.firebase.google.com/project/forumgo-4f37d
- [ ] Check Authentication → Users (should see your user)
- [ ] Check Firestore → surveys collection (should see your survey)
- [ ] Check Firestore → responses collection (should see your response)

## ✅ **SUCCESS INDICATORS**

If all steps complete without errors, your app is working correctly!

## 🚨 **If Something Fails**

- Check Expo DevTools: http://localhost:19002
- Check console logs for errors
- Verify internet connection
- Check Firebase Console for data

---

**Total Test Time: ~5 minutes**
**Result: Fully functional ForumGo_Pro app!**


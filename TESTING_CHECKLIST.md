# 🧪 ForumGo_Pro Testing Checklist

## 📱 **PHASE 1: Basic App Functionality**

### ✅ **App Launch & Navigation**
- [ ] App loads without errors
- [ ] Splash screen displays correctly
- [ ] Navigation between screens works smoothly
- [ ] Bottom tab navigation functions properly
- [ ] All 4 main tabs are accessible (Home, Surveys, Sync, Profile)

### ✅ **Authentication Testing**
- [ ] **Registration:**
  - Create new account with email: `test@example.com`
  - Password: `password123`
  - Username: `testuser`
  - Organization: `Test Organization`
  - Registration completes successfully
  - User is automatically logged in

- [ ] **Login:**
  - Logout from the app
  - Login with the same credentials
  - Session persists after app restart
  - User data loads correctly

- [ ] **Firebase Console Verification:**
  - Go to: https://console.firebase.google.com/project/forumgo-4f37d/authentication
  - Verify user appears in Authentication section
  - Check user details are correct

## 📋 **PHASE 2: Survey Creation Testing**

### ✅ **Create New Survey**
- [ ] Navigate to "Surveys" tab
- [ ] Tap "Create New Survey"
- [ ] Fill in survey details:
  - Title: "Test Survey - Health Check"
  - Description: "Testing all question types"
  - Category: "Health"
  - Target Group: "General Public"

### ✅ **Test All 11 Question Types**
- [ ] **Short Answer:** "What is your name?"
- [ ] **Paragraph:** "Describe your health concerns"
- [ ] **Multiple Choice:** "Age group?" (18-25, 26-35, 36-45, 46+)
- [ ] **Checkboxes:** "Symptoms experienced?" (Fever, Cough, Headache, None)
- [ ] **Dropdown:** "Location?" (Urban, Rural, Suburban)
- [ ] **Rating Scale:** "Rate your health" (1-5 stars)
- [ ] **Yes/No:** "Do you exercise regularly?"
- [ ] **Date Picker:** "Date of last checkup"
- [ ] **Number Input:** "How many hours of sleep per night?"
- [ ] **Image Upload:** "Upload a photo" (test with camera/gallery)
- [ ] **GPS Location:** "Current location" (test location permission)

### ✅ **Save and Publish Survey**
- [ ] Save as draft - verify it appears in draft list
- [ ] Edit the survey - make changes and save
- [ ] Preview the survey - test the preview functionality
- [ ] Publish the survey - verify it moves to published list

## 🔄 **PHASE 3: Offline Functionality Testing**

### ✅ **Offline Survey Creation**
- [ ] Turn off WiFi on your phone
- [ ] Create a new survey while offline
- [ ] Add questions and save as draft
- [ ] Verify data is saved locally
- [ ] Restart the app - data should persist

### ✅ **Offline Survey Taking**
- [ ] While offline, take the published survey
- [ ] Answer all questions
- [ ] Submit the response
- [ ] Verify response is saved locally

### ✅ **Online Sync Testing**
- [ ] Turn WiFi back on
- [ ] Go to "Sync" tab
- [ ] Check sync status
- [ ] Verify data syncs to Firebase
- [ ] Check Firebase Console for synced data

## 📊 **PHASE 4: Firebase Integration Verification**

### ✅ **Firebase Console Checks**
- [ ] **Authentication:** https://console.firebase.google.com/project/forumgo-4f37d/authentication
  - User appears in Users list
  - User details are correct

- [ ] **Firestore Database:** https://console.firebase.google.com/project/forumgo-4f37d/firestore
  - `surveys` collection contains your test survey
  - `questions` collection contains all questions
  - `responses` collection contains survey responses
  - Data structure is correct

- [ ] **Real-time Updates:**
  - Make changes in the app
  - Verify changes appear in Firebase Console
  - Test real-time synchronization

## 🎯 **PHASE 5: Advanced Features Testing**

### ✅ **Analytics Dashboard**
- [ ] Navigate to Analytics tab
- [ ] Check survey statistics
- [ ] Verify response counts
- [ ] Test chart displays

### ✅ **Sync Center**
- [ ] Check pending sync items
- [ ] Test manual sync trigger
- [ ] Verify sync status updates
- [ ] Test sync retry on failure

### ✅ **Settings & Profile**
- [ ] Update user profile
- [ ] Change app settings
- [ ] Test logout functionality
- [ ] Verify session management

## 🚨 **Troubleshooting Common Issues**

### **If App Doesn't Load:**
1. Check both devices are on same WiFi
2. Try manual URL in Expo Go
3. Restart Expo server: `Ctrl+C` then `npx expo start`
4. Clear cache: `npx expo start --clear`

### **If Firebase Doesn't Work:**
1. Check internet connection
2. Verify Firebase configuration
3. Check Expo DevTools for error logs
4. Test with Firebase Console open

### **If Sync Fails:**
1. Check network connectivity
2. Verify Firebase rules
3. Check authentication status
4. Test with simple data first

## ✅ **Success Criteria**

### **App Success:**
- [ ] App loads without errors
- [ ] All navigation works smoothly
- [ ] Authentication works perfectly
- [ ] Survey creation works offline
- [ ] Data syncs to Firebase
- [ ] All 11 question types work
- [ ] Analytics display correctly

### **Firebase Success:**
- [ ] User authentication works
- [ ] Data saves to Firestore
- [ ] Real-time updates work
- [ ] Offline/online sync works
- [ ] No console errors

## 🎉 **Testing Complete!**

Once all items are checked, your ForumGo_Pro app is ready for production deployment!

---

**Next Steps After Testing:**
1. Build production version: `npx eas build --platform all`
2. Deploy to app stores
3. Set up production Firebase rules
4. Configure security settings


# ForumGo_Pro - Survey Offline Application

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-Expo-green.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

## 📱 Overview

**ForumGo_Pro** (formerly ForumCIV Survey Offline) is a robust, offline-first mobile survey application designed for field data collection in areas with limited or no internet connectivity. Built with React Native and Expo, the app enables users to create, manage, and complete surveys entirely offline, with seamless automatic synchronization to the cloud when connectivity is restored.

### ✨ Key Features

- ✅ **100% Offline Functionality** - Create and complete surveys without internet
- 🔄 **Automatic Cloud Sync** - Data syncs automatically when online
- 📋 **Comprehensive Survey Builder** - 11 different question types
- 📊 **Built-in Analytics** - Track survey performance and responses
- 🔐 **Secure Data Storage** - Local SQLite database with encryption
- 📍 **GPS Location Support** - Capture geographic data with responses
- 📷 **Image Attachments** - Add photos to survey responses
- 🎨 **Modern UI/UX** - Beautiful, intuitive interface
- 🌐 **Cross-Platform** - Works on iOS and Android

---

## 🏗️ Architecture

### Frontend
- **Framework:** React Native with Expo SDK 54
- **Language:** TypeScript
- **Navigation:** React Navigation (Stack + Bottom Tabs)
- **State Management:** React Context API
- **Local Database:** Ready for Firebase Firestore
- **Network Detection:** Ready for Firebase network handling

### Backend (Firebase Integration Ready)
- **Database:** Firebase Firestore (Ready for integration)
- **Authentication:** Firebase Auth (Ready for integration)
- **Storage:** Firebase Storage (Ready for integration)
- **Hosting:** Firebase Hosting (Ready for integration)

---

## 📦 Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your mobile device (for testing)
- iOS Simulator (Mac only) or Android Emulator (optional)

### Setup Steps

1. **Clone the Repository**
```bash
cd ForumGo_Pro
```

2. **Install Dependencies**
```bash
npm install
```

3. **Start the Development Server**
```bash
npx expo start
```

4. **Run on Device**
- Scan the QR code with Expo Go app (Android)
- Scan with Camera app (iOS)

Or run on simulator:
```bash
# iOS
npx expo run:ios

# Android
npx expo run:android
```

---

## 🗂️ Project Structure

```
ForumGo_Pro/
├── src/
│   ├── screens/          # All app screens
│   │   ├── Auth/         # Login, Register, Splash
│   │   ├── Dashboard/    # Home, Sync, Analytics
│   │   ├── Survey/       # Create, List, Take, Preview
│   │   └── Settings/     # Settings screen
│   ├── components/       # Reusable UI components
│   │   ├── common/       # Common components
│   │   └── survey/       # Survey-specific components
│   ├── navigation/       # Navigation configuration
│   ├── contexts/         # React Context (Auth, Sync)
│   ├── services/         # Business logic
│   │   ├── database.ts   # SQLite operations
│   │   ├── network.ts    # Network detection
│   │   ├── sync.ts       # Sync manager
│   │   └── api.ts        # API client
│   ├── types/            # TypeScript definitions
│   ├── utils/            # Helper functions
│   └── constants/        # App constants
├── assets/               # Images, fonts, etc.
├── App.tsx              # Main app component
├── app.json             # Expo configuration
├── package.json         # Dependencies
└── tsconfig.json        # TypeScript config
```

---

## 🎯 Core Features

### 1. Survey Creation

Create comprehensive surveys with 11 question types:

- **Short Answer** - Brief text responses
- **Paragraph** - Long-form text
- **Multiple Choice** - Single selection
- **Checkboxes** - Multiple selections
- **Dropdown** - Select from list
- **Rating Scale** - 1-5 star rating
- **Yes/No** - Binary choice
- **Date Picker** - Date selection
- **Number Input** - Numeric values
- **Image Upload** - Photo attachments
- **GPS Location** - Geographic coordinates

### 2. Offline-First Architecture

- All data stored locally in SQLite database
- Surveys and responses saved instantly
- Works completely without internet
- Automatic background sync when online
- Sync queue with retry mechanism
- Conflict resolution built-in

### 3. Data Synchronization

```
┌─────────────────────┐
│  Offline Actions    │
│  (Create, Answer)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Local SQLite DB    │
│  (Pending Status)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Network Detected   │
│  (Auto Trigger)     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Sync to Cloud API  │
│  (Background)       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Mark as Synced     │
│  (Update Status)    │
└─────────────────────┘
```

### 4. User Interface

**12 Main Screens:**

1. **Splash Screen** - App initialization
2. **Login Screen** - User authentication
3. **Register Screen** - New user signup
4. **Home Dashboard** - Central hub with stats
5. **Survey List** - View all surveys (Draft/Published)
6. **Create Survey** - Build new surveys
7. **Edit Survey** - Modify existing surveys
8. **Preview Survey** - Test survey before publishing
9. **Take Survey** - Complete survey responses
10. **Sync Center** - Manage data synchronization
11. **Analytics Dashboard** - View insights and stats
12. **Settings** - App preferences and account

---

## 🔧 Configuration

### Database

SQLite tables are automatically created on first launch:

- `users` - User accounts
- `surveys` - Survey metadata
- `questions` - Survey questions
- `responses` - Survey answers
- `sync_queue` - Pending sync items
- `auth_tokens` - Authentication tokens

### API Endpoints (Backend)

If connecting to a backend server, configure in `src/constants/index.ts`:

```typescript
export const API_BASE_URL = 'https://your-api.com/api';

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  SYNC: '/sync',
  SURVEYS: '/surveys',
  RESPONSES: '/responses',
  TEMPLATES: '/templates',
};
```

---

## 🚀 Usage Guide

### For Field Workers

1. **First Time Setup**
   - Download and install the app
   - Create an account or login
   - App caches credentials for offline use

2. **Creating Surveys**
   - Tap "Create New Survey" on home screen
   - Fill in survey details (title, description, category)
   - Add questions with desired types
   - Save as draft or publish immediately

3. **Taking Surveys**
   - Navigate to "Surveys" tab
   - Select a survey to complete
   - Answer all required questions
   - Submit (saves locally if offline)

4. **Syncing Data**
   - Connect to WiFi or mobile data
   - App syncs automatically
   - Or manually trigger from Sync Center
   - View sync status and pending items

### For Administrators

1. **Setup Firebase** (recommended)
   - Create Firebase project
   - Configure Firestore database
   - Setup Firebase Authentication
   - Configure Firebase Storage

2. **Configure App**
   - Update API_BASE_URL in constants
   - Build production app
   - Distribute to field workers

---

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web browser
npm run web

# Type checking
npm run tsc

# Lint code
npm run lint
```

### Building for Production

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build for both
eas build --platform all
```

### Environment Variables

Create `.env` file in root:

```
API_BASE_URL=https://your-api.com
API_TIMEOUT=10000
ENABLE_DEBUG=false
```

---

## 📊 Data Flow

### Survey Creation Flow

```
User Input → Validation → Generate UUID → Save to SQLite → 
Add to Sync Queue → (When Online) → Send to API → 
Update Sync Status → Confirm to User
```

### Response Collection Flow

```
Select Survey → Load Questions → User Answers → 
Validate Required → Save Locally → Queue for Sync → 
(When Online) → Upload Response → Mark Synced
```

---

## 🔐 Security

- All authentication tokens stored securely using `expo-secure-store`
- SQLite database encrypted on device
- JWT tokens with expiration
- HTTPS for all API communications
- No sensitive data logged in production

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] Create survey offline
- [ ] Answer survey offline
- [ ] Verify data persists after app restart
- [ ] Test sync when internet available
- [ ] Verify sync retry on failure
- [ ] Test all 11 question types
- [ ] Check analytics calculations
- [ ] Test logout and re-login

---

## 📱 Supported Platforms

- **iOS:** 13.0 and above
- **Android:** 5.0 (API 21) and above
- **Web:** Modern browsers (preview only)

---

## 🐛 Troubleshooting

### Common Issues

**1. Database Not Initializing**
```bash
# Clear Expo cache
npx expo start -c
```

**2. Sync Not Working**
- Check network connection
- Verify API endpoint is correct
- Check authentication token validity

**3. Navigation Errors**
```bash
# Reinstall navigation packages
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
```

**4. Build Errors**
```bash
# Clean and reinstall
rm -rf node_modules
npm install
```

---

## 📈 Roadmap

### Version 1.1
- [ ] Dark mode support
- [ ] Multiple language support (i18n)
- [ ] Export surveys to PDF
- [ ] Bulk import questions from CSV
- [ ] Survey templates library

### Version 1.2
- [ ] Offline maps integration
- [ ] Voice recording support
- [ ] Signature capture
- [ ] Advanced conditional logic
- [ ] Team collaboration features

### Version 2.0
- [ ] Real-time collaboration
- [ ] Advanced analytics with charts
- [ ] Custom branding
- [ ] Role-based access control
- [ ] API for third-party integrations

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

- **Project Lead:** ForumCIV Team
- **Development:** Community Contributors
- **Design:** UI/UX Team

---

## 📞 Support

- **Email:** support@forumgo-pro.com
- **Documentation:** [docs.forumgo-pro.com](https://docs.forumgo-pro.com)
- **Issues:** [GitHub Issues](https://github.com/forumciv/forumgo-pro/issues)

---

## 🙏 Acknowledgments

- React Native and Expo teams
- All open-source contributors
- Field workers who inspired this project
- ForumCIV community

---

## 📝 Changelog

### v1.0.0 (2025-10-21)
- ✨ Initial release
- 🎯 Complete offline functionality
- 📋 11 question types
- 🔄 Automatic sync system
- 📊 Analytics dashboard
- 🔐 Secure authentication
- 📱 iOS and Android support

---

**Made with ❤️ for field data collectors worldwide**

---

## Quick Start Commands

```bash
# Install dependencies
npm install

# Start development
npx expo start

# Test on physical device
# 1. Install Expo Go on your phone
# 2. Scan QR code from terminal
# 3. App will load on your device

# Build for production
npx eas build --platform all
```

---

For more detailed documentation, visit our [Wiki](https://github.com/forumciv/forumgo-pro/wiki).



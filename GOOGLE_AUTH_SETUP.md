# Google Authentication Setup Guide

To enable real Google Sign-In, you need to configure Google OAuth credentials:

## Step 1: Get Google OAuth Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project or create a new one
3. Enable the Google+ API
4. Go to "Credentials" in the left sidebar
5. Click "Create Credentials" → "OAuth 2.0 Client IDs"
6. Choose "Web application" as the application type
7. Add authorized redirect URIs:
   - For Expo: `https://auth.expo.io/@your-expo-username/your-app-slug`
   - For development: `exp://localhost:19000/--/`
8. Copy the Client ID

## Step 2: Update the Client ID

In `src/contexts/AuthContext.tsx`, replace the placeholder client ID:

```typescript
// Replace this line:
clientId: '40630333155-8k9j2m3n4p5q6r7s8t9u0v1w2x3y4z5a.apps.googleusercontent.com',

// With your actual client ID:
clientId: 'YOUR_ACTUAL_CLIENT_ID_HERE.apps.googleusercontent.com',
```

## Step 3: Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Authentication → Sign-in method
4. Enable Google as a sign-in provider
5. Add your OAuth client ID from Step 1

## Step 4: Test the Implementation

1. Run the app: `npx expo start`
2. Click "Continue with Google"
3. You should see the Google OAuth flow
4. After authentication, you'll be logged in with your real Google account

## Troubleshooting

- Make sure the redirect URI matches exactly
- Ensure Google+ API is enabled
- Check that the client ID is correct
- Verify Firebase Authentication is properly configured

# Google OAuth Redirect URI Fix

## The Real Issue ✅

The error **"redirect_uri_mismatch"** occurs because the Google OAuth app is missing the correct redirect URI that AWS Cognito uses.

## Root Cause Analysis

1. **Working Configuration Identified**:
   - User Pool: `us-east-1_x1vlPrRRp` (helixar-drag-users)
   - Client ID: `6eumvhcmmcforg70u720olkf92`
   - Domain: `helixar-drag-users`
   - Google OAuth Client: `889661961088-7fjeiesd3bemj4kbleghcv663lq59n7l.apps.googleusercontent.com`

2. **The Problem**: 
   - Cognito sends users to Google with redirect URI: `https://helixar-drag-users.auth.us-east-1.amazoncognito.com/oauth2/idpresponse`
   - This URI is NOT configured in the Google OAuth app settings

## Solution: Add Redirect URI to Google OAuth App

### Step 1: Access Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Find the OAuth 2.0 Client ID: `889661961088-7fjeiesd3bemj4kbleghcv663lq59n7l.apps.googleusercontent.com`

### Step 2: Add the Missing Redirect URI
Add this **exact** redirect URI to the "Authorized redirect URIs" list:

```
https://helixar-drag-users.auth.us-east-1.amazoncognito.com/oauth2/idpresponse
```

### Step 3: Verify Current Settings
The Google OAuth app should have these redirect URIs configured:
- `https://helixar-drag-users.auth.us-east-1.amazoncognito.com/oauth2/idpresponse` ← **ADD THIS**
- Any other existing URIs for your backend callbacks

## Configuration Restored ✅

I've reverted all the frontend code back to the **original working configuration**:

### Environment Variables (`.env.local`):
```env
NEXT_PUBLIC_COGNITO_USER_POOL_ID=us-east-1_x1vlPrRRp
NEXT_PUBLIC_COGNITO_CLIENT_ID=6eumvhcmmcforg70u720olkf92
NEXT_PUBLIC_COGNITO_DOMAIN=helixar-drag-users
NEXT_PUBLIC_COGNITO_REGION=us-east-1
```

### Authentication Flow:
- ✅ Backend-based OAuth (not Amplify frontend)
- ✅ Redirects to `{API_URL}/api/auth/oauth/google`
- ✅ Cognito callbacks to `{API_URL}/api/auth/callback`
- ✅ Backend server running on port 4002

## Testing After Fix

Once you add the redirect URI to Google OAuth app:

1. **Test Localhost**:
   - Go to: `http://localhost:3002/auth/sign-in`
   - Click "Continue with Google"
   - Should redirect: `localhost:3002` → `backend:4002` → `Cognito` → `Google` → `Cognito` → `backend:4002` → `localhost:3002`

2. **Test Production**:
   - Go to: `https://helixar.pro/auth/sign-in`
   - Should work the same way

## Why This Happened

The authentication was working before, but something changed recently that caused the redirect URI mismatch. This could be due to:
- Google OAuth app settings were modified
- Cognito domain configuration changed
- Or the redirect URI was accidentally removed from Google OAuth app

## Next Steps

1. ✅ **Add the redirect URI to Google OAuth app** (manual step required)
2. ✅ Test the authentication flow
3. ✅ Verify both localhost and production work

---

**Status**: Ready to test after adding redirect URI to Google OAuth app!

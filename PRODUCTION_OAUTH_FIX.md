# Production OAuth Fix - helixar.pro

## Issue Identified ✅

The error `https://helixar.pro/?error=invalid_request` was caused by **OAuth flows being disabled** in the AWS Cognito client configuration.

## Root Cause

The Cognito client had `AllowedOAuthFlowsUserPoolClient: false`, which completely disabled OAuth functionality, causing the `invalid_request` error.

## Fix Applied ✅

### 1. **Enabled OAuth Flows in Cognito Client**
```bash
aws cognito-idp update-user-pool-client \
  --user-pool-id us-east-1_x1vlPrRRp \
  --client-id 6eumvhcmmcforg70u720olkf92 \
  --callback-urls "http://localhost:4002/api/auth/callback" "https://api.helixar.pro/api/auth/callback" "https://chatty-jars-lose.loca.lt/api/auth/callback" "https://helixar.pro/api/auth/callback" \
  --allowed-o-auth-flows "code" \
  --allowed-o-auth-scopes "email" "openid" "profile" \
  --allowed-o-auth-flows-user-pool-client \
  --supported-identity-providers "COGNITO" "Google"
```

**Result**: `AllowedOAuthFlowsUserPoolClient: true` ✅

### 2. **Updated Production API URL Detection**
Added automatic detection for production environment in the frontend code:

```typescript
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname === 'helixar.pro' 
    ? 'https://api.helixar.pro' 
    : 'http://localhost:4002');
```

This ensures that:
- **Localhost**: Uses `http://localhost:4002`
- **Production**: Uses `https://api.helixar.pro`
- **Environment Variable**: Takes precedence if set

## Current Configuration ✅

### Cognito Client Settings:
- **User Pool**: `us-east-1_x1vlPrRRp` (helixar-drag-users)
- **Client ID**: `6eumvhcmmcforg70u720olkf92`
- **OAuth Flows**: ✅ Enabled
- **Callback URLs**:
  - `http://localhost:4002/api/auth/callback` (localhost)
  - `https://api.helixar.pro/api/auth/callback` (production API)
  - `https://helixar.pro/api/auth/callback` (production fallback)
  - `https://chatty-jars-lose.loca.lt/api/auth/callback` (tunnel)

### Google Identity Provider:
- **Client ID**: `889661961088-7fjeiesd3bemj4kbleghcv663lq59n7l.apps.googleusercontent.com`
- **Required Redirect URI**: `https://helixar-drag-users.auth.us-east-1.amazoncognito.com/oauth2/idpresponse`

## Testing Instructions

### For helixar.pro:
1. Go to: `https://helixar.pro/auth/sign-in`
2. Click "Continue with Google"
3. Should redirect: `helixar.pro` → `api.helixar.pro` → `Cognito` → `Google` → `Cognito` → `api.helixar.pro` → `helixar.pro`

### For localhost:
1. Go to: `http://localhost:3002/auth/sign-in`
2. Click "Continue with Google"
3. Should redirect: `localhost:3002` → `localhost:4002` → `Cognito` → `Google` → `Cognito` → `localhost:4002` → `localhost:3002`

## Next Steps

1. ✅ **OAuth flows are now enabled**
2. ✅ **Production API URL detection added**
3. ⏳ **Test the authentication flow on helixar.pro**
4. ⏳ **Ensure the Google OAuth app has the correct redirect URI** (if still getting redirect_uri_mismatch)

---

**Status**: Ready to test! The `invalid_request` error should now be resolved.

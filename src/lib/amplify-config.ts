import { Amplify } from 'aws-amplify';

if (typeof window !== 'undefined') {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || '',
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || '',
        loginWith: {
          oauth: {
            domain: `${process.env.NEXT_PUBLIC_COGNITO_DOMAIN || ''}.auth.${process.env.NEXT_PUBLIC_COGNITO_REGION || 'us-east-1'}.amazoncognito.com`,
            scopes: ['openid', 'email', 'profile'],
            redirectSignIn: [`${window.location.origin}/auth/callback`],
            redirectSignOut: [`${window.location.origin}/auth/sign-in`],
            responseType: 'code',
          },
        },
      },
    },
  });
}




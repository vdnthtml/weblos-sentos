import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
  CognitoUserSession,
} from 'amazon-cognito-identity-js';

const poolData = {
  UserPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID || '',
  ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID || '',
};

let userPool: CognitoUserPool | null = null;

function isCognitoConfigured() {
  return Boolean(poolData.UserPoolId && poolData.ClientId);
}

function getUserPool(): CognitoUserPool {
  if (!isCognitoConfigured()) {
    throw new Error(
      'Cognito is not configured. Set NEXT_PUBLIC_COGNITO_USER_POOL_ID and NEXT_PUBLIC_COGNITO_CLIENT_ID in .env.local.'
    );
  }

  if (!userPool) {
    userPool = new CognitoUserPool(poolData);
  }

  return userPool;
}

function getOptionalUserPool(): CognitoUserPool | null {
  if (!isCognitoConfigured()) {
    return null;
  }

  return getUserPool();
}

export interface SignUpParams {
  email: string;
  password: string;
  name: string;
}

export interface SignInParams {
  email: string;
  password: string;
}

export interface CognitoAuthUser {
  sub: string;
  email: string;
  name?: string;
  email_verified?: boolean;
}

// Sign Up
export function signUp({ email, password, name }: SignUpParams): Promise<CognitoUser> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const attributeList = [
      new CognitoUserAttribute({ Name: 'email', Value: email }),
      new CognitoUserAttribute({ Name: 'name', Value: name }),
    ];

    pool.signUp(email, password, attributeList, [], (err, result) => {
      if (err) {
        reject(err);
        return;
      }
      if (!result) {
        reject(new Error('Sign up failed'));
        return;
      }
      resolve(result.user);
    });
  });
}

// Confirm Sign Up (email verification)
export function confirmSignUp(email: string, code: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const userData = {
      Username: email,
      Pool: pool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.confirmRegistration(code, true, (err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

// Sign In
export function signIn({ email, password }: SignInParams): Promise<CognitoUserSession> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const authenticationData = {
      Username: email,
      Password: password,
    };

    const authenticationDetails = new AuthenticationDetails(authenticationData);

    const userData = {
      Username: email,
      Pool: pool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.authenticateUser(authenticationDetails, {
      onSuccess: (session) => {
        resolve(session);
      },
      onFailure: (err) => {
        reject(err);
      },
      newPasswordRequired: () => {
        reject(new Error('New password required'));
      },
    });
  });
}

// Sign Out
export function signOut(): Promise<void> {
  return new Promise((resolve) => {
    const pool = getOptionalUserPool();
    const cognitoUser = pool?.getCurrentUser();
    if (cognitoUser) {
      cognitoUser.signOut();
    }
    resolve();
  });
}

// Get Current User
export function getCurrentUser(): Promise<CognitoAuthUser | null> {
  return new Promise((resolve, reject) => {
    const pool = getOptionalUserPool();
    const cognitoUser = pool?.getCurrentUser();

    if (!cognitoUser) {
      resolve(null);
      return;
    }

    cognitoUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) {
        reject(err || new Error('No session'));
        return;
      }

      if (!session.isValid()) {
        resolve(null);
        return;
      }

      cognitoUser.getUserAttributes((err, attributes) => {
        if (err) {
          reject(err);
          return;
        }

        const user: CognitoAuthUser = {
          sub: session.getIdToken().payload.sub,
          email: session.getIdToken().payload.email,
        };

        if (attributes) {
          attributes.forEach((attr) => {
            if (attr.Name === 'name') {
              user.name = attr.Value;
            }
            if (attr.Name === 'email_verified') {
              user.email_verified = attr.Value === 'true';
            }
          });
        }

        resolve(user);
      });
    });
  });
}

// Get Current Session (for tokens)
export function getCurrentSession(): Promise<CognitoUserSession | null> {
  return new Promise((resolve, reject) => {
    const pool = getOptionalUserPool();
    const cognitoUser = pool?.getCurrentUser();

    if (!cognitoUser) {
      resolve(null);
      return;
    }

    cognitoUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err) {
        reject(err);
        return;
      }

      if (!session || !session.isValid()) {
        resolve(null);
        return;
      }

      resolve(session);
    });
  });
}

// Get Access Token
export async function getAccessToken(): Promise<string | null> {
  try {
    const session = await getCurrentSession();
    return session?.getAccessToken().getJwtToken() || null;
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}

// Get ID Token
export async function getIdToken(): Promise<string | null> {
  try {
    const session = await getCurrentSession();
    return session?.getIdToken().getJwtToken() || null;
  } catch (error) {
    console.error('Error getting ID token:', error);
    return null;
  }
}

// Refresh Session
export function refreshSession(): Promise<CognitoUserSession> {
  return new Promise((resolve, reject) => {
    const pool = getOptionalUserPool();
    const cognitoUser = pool?.getCurrentUser();

    if (!cognitoUser) {
      reject(new Error('No user found'));
      return;
    }

    cognitoUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) {
        reject(err || new Error('No session'));
        return;
      }

      const refreshToken = session.getRefreshToken();

      cognitoUser.refreshSession(refreshToken, (err, newSession) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(newSession);
      });
    });
  });
}

// Resend Confirmation Code
export function resendConfirmationCode(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const userData = {
      Username: email,
      Pool: pool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.resendConfirmationCode((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

// Forgot Password
export function forgotPassword(email: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const userData = {
      Username: email,
      Pool: pool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.forgotPassword({
      onSuccess: () => {
        resolve();
      },
      onFailure: (err) => {
        reject(err);
      },
    });
  });
}

// Confirm Password Reset
export function confirmPassword(email: string, code: string, newPassword: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let pool: CognitoUserPool;
    try {
      pool = getUserPool();
    } catch (error) {
      reject(error);
      return;
    }

    const userData = {
      Username: email,
      Pool: pool,
    };

    const cognitoUser = new CognitoUser(userData);

    cognitoUser.confirmPassword(code, newPassword, {
      onSuccess: () => {
        resolve();
      },
      onFailure: (err) => {
        reject(err);
      },
    });
  });
}







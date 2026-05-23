export interface User {
  userId: string;
  email: string;
  name?: string;
  picture?: string;
  emailVerified?: boolean;
  tier: 'free' | 'premium' | 'enterprise';
  isTestUser?: boolean;
  createdAt?: string;
  lastLogin?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  message?: string;
  isAuthenticated: boolean;
}

export interface LoginUrlResponse {
  success: boolean;
  loginUrl: string;
  message: string;
}









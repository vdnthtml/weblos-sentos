"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { cn } from "@/lib/utils";
import { EncryptedText } from "./encrypted-text";
import { Loader2, AlertCircle } from "lucide-react";

export function SignupFormDemo({ isLogin = false }: { isLogin?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = () => {
    try {
      // Redirect to AWS Cognito Google OAuth (original working setup)
      const cognitoDomain = 'helixar-drag-users.auth.us-east-1.amazoncognito.com';
      const clientId = '6eumvhcmmcforg70u720olkf92';
      // Use env variable - MUST be set at build time for production
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const redirectUri = `${apiUrl}/api/auth/callback`;
      const state = Math.random().toString(36).substring(7);
      
      // Store state for verification
      sessionStorage.setItem('oauth_state', state);
      
      const googleAuthUrl = `https://${cognitoDomain}/oauth2/authorize?` +
        `identity_provider=Google&` +
        `response_type=code&` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=email+openid+profile&` +
        `state=${state}`;
      
      console.log('🔐 Redirecting to Google OAuth:', googleAuthUrl);
      window.location.href = googleAuthUrl;
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      setError(error.message || 'Google sign-in failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!email || !password) {
      setError("Please fill in all required fields");
      setIsLoading(false);
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (isLogin) {
      // For now, redirect to Google OAuth since email/password isn't fully implemented
      setError("Please use Google Sign In for authentication");
      setIsLoading(false);
    } else {
      // Signup flow - would need backend endpoint
      setError("Please use Google Sign Up for authentication");
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-xs w-full mx-auto rounded-none md:rounded-xl p-3 md:p-5 shadow-2xl bg-white/5 dark:bg-white/5 backdrop-blur-2xl border border-white/10">
      <EncryptedText 
        text={isLogin ? "Welcome back" : "Welcome to Helixar"}
        className="font-bold text-base text-white mb-1"
      />
      <p className="text-neutral-300 text-xs max-w-sm mt-1">
        {isLogin ? "Login to continue" : "Your distribution starts here."}
      </p>

      <form className="my-4" onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2 mb-2">
            <LabelInputContainer>
              <Label htmlFor="firstname">First name</Label>
              <Input 
                id="firstname" 
                placeholder="Tyler" 
                type="text"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                disabled={isLoading}
              />
            </LabelInputContainer>
            <LabelInputContainer>
              <Label htmlFor="lastname">Last name</Label>
              <Input 
                id="lastname" 
                placeholder="Durden" 
                type="text"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                disabled={isLoading}
              />
            </LabelInputContainer>
          </div>
        )}
        <LabelInputContainer className="mb-2">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            placeholder="you@example.com" 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            required
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-2">
          <Label htmlFor="password">Password</Label>
          <Input 
            id="password" 
            placeholder="••••••••" 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
          />
        </LabelInputContainer>
        {!isLogin && (
          <LabelInputContainer className="mb-4">
            <Label htmlFor="confirmpassword">Confirm</Label>
            <Input
              id="confirmpassword"
              placeholder="••••••••"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              required
            />
          </LabelInputContainer>
        )}

        {error && (
          <div className="flex items-center gap-2 p-2 mb-3 bg-red-500/10 border border-red-500/20 rounded-md text-xs text-red-400">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          className="bg-gradient-to-br relative group/btn from-black dark:from-zinc-900 dark:to-zinc-900 to-neutral-600 block dark:bg-zinc-800 w-full text-white rounded-md h-8 font-medium text-xs shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:shadow-[0px_1px_0px_0px_var(--zinc-800)_inset,0px_-1px_0px_0px_var(--zinc-800)_inset] disabled:opacity-50 disabled:cursor-not-allowed"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Loading...
            </span>
          ) : (
            <>{isLogin ? "Sign in" : "Sign up"} &rarr;</>
          )}
          <BottomGradient />
        </button>

        <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-4 h-[1px] w-full" />

        <div className="flex flex-col space-y-2">
          <button
            className="relative group/btn flex space-x-2 items-center justify-start px-3 w-full text-black rounded-md h-8 font-medium text-xs shadow-input bg-gray-50 dark:bg-zinc-900 dark:shadow-[0px_0px_1px_1px_var(--neutral-800)] disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <IconBrandGoogle className="h-3 w-3 text-neutral-800 dark:text-neutral-300" />
            <span className="text-neutral-700 dark:text-neutral-300 text-xs">
              {isLogin ? "Sign in" : "Sign up"} with Google
            </span>
            <BottomGradient />
          </button>
        </div>
        
        <p className="text-neutral-600 text-xs max-w-sm mt-2 dark:text-neutral-300 text-center">
          {isLogin ? (
            <>
              Don't have an account?{" "}
              <a href="/auth/sign-up" className="text-blue-500 hover:underline">
                Sign up
              </a>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <a href="/auth/sign-in" className="text-blue-500 hover:underline">
                Login
              </a>
            </>
          )}
        </p>
      </form>
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
      <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-col space-y-2 w-full", className)}>
      {children}
    </div>
  );
};

const IconBrandGoogle = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
};

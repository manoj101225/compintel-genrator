'use client';

import { useAuth as useClerkAuth } from '@clerk/nextjs';

// Module-level static constants. Evaluated once at load time.
// Since these do not change at runtime, the hook call order
// is completely invariant across all renders of the application,
// satisfying React's strict Hook conditions.
const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
const hasClerkKeys = 
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
  !!process.env.CLERK_SECRET_KEY;
const isBypassed = isBypassEnabled || !hasClerkKeys;

interface AppAuthResult {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null | undefined;
}

/**
 * Custom Unified Auth Hook.
 * If in Local Dev Bypass mode, returns a mocked active session instantly
 * without ever initializing or invoking ClerkJS hooks.
 */
export function useAppAuth(): AppAuthResult {
  if (isBypassed) {
    return {
      isLoaded: true,
      isSignedIn: true,
      userId: 'dev_user_123',
    };
  }

  // Safe wrapper execution: Only called if Clerk keys are active
  try {
    const authResult = useClerkAuth();
    return {
      isLoaded: authResult.isLoaded,
      isSignedIn: authResult.isSignedIn ?? false,
      userId: authResult.userId,
    };
  } catch (error) {
    return {
      isLoaded: true,
      isSignedIn: false,
      userId: null,
    };
  }
}
export { isBypassed };

'use client';

import React from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { isBypassed } from '@/hooks/useAppAuth';

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Resilient Auth Provider that conditionally loads ClerkProvider.
 * If Clerk is bypassed, it renders children directly without loading ClerkJS scripts.
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (isBypassed || !publishableKey) {
    // Return children directly. Bypasses ClerkJS client execution completely!
    return <>{children}</>;
  }

  return (
    <ClerkProvider publishableKey={publishableKey}>
      {children}
    </ClerkProvider>
  );
};

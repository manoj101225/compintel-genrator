import { auth } from '@clerk/nextjs/server';

export interface UserSession {
  userId: string;
  email?: string;
  isDevBypass: boolean;
}

/**
 * Resolves the current authenticated user session.
 * Seamlessly handles Local Developer Bypass mode when Clerk keys are missing.
 */
export async function getAuthSession(): Promise<UserSession> {
  const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
  const hasClerkKeys = 
    !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
    !!process.env.CLERK_SECRET_KEY;

  if (isBypassEnabled || !hasClerkKeys) {
    return {
      userId: 'dev_user_123',
      email: 'dev@scalelevels.com',
      isDevBypass: true,
    };
  }

  try {
    const authSession = await auth();
    const userId = authSession.userId;

    if (!userId) {
      throw new Error('Unauthorized');
    }

    return {
      userId,
      isDevBypass: false,
    };
  } catch (error) {
    // If Clerk fails or is unconfigured, return unauthorized to throw standard API boundary responses
    throw new Error('Unauthorized');
  }
}

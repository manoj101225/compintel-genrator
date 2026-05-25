import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// Match protected routes (Dashboard and APIs)
const isProtectedRoute = createRouteMatcher(['/dashboard(.*)', '/api/runtime(.*)', '/api/configs(.*)']);

export default clerkMiddleware(async (auth, req) => {
  const isBypassEnabled = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === 'true';
  const hasClerkKeys = 
    !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
    !!process.env.CLERK_SECRET_KEY;

  // Local Dev Bypass: Skip authentication protection
  if (isBypassEnabled || !hasClerkKeys) {
    return;
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html|css|js|json|png|jpg|jpeg|gif|svg|ico|webp|jp2|dm|txt|xml|zip|csv|sw\\.js)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};

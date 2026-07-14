import { clerkMiddleware } from "@clerk/nextjs/server";

// Clerk still needs middleware for session plumbing.
// Auth checks live on protected pages/layouts via auth.protect()
// (createRouteMatcher path-gating is deprecated).
export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};

import { auth, currentUser } from "@clerk/nextjs/server";
import { PlatformRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function requireAuth() {
  const session = await auth();
  if (!session.userId) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function ensureLocalUser() {
  const session = await auth();
  if (!session.userId) {
    return null;
  }

  const existing = await prisma.user.findUnique({
    where: { clerkUserId: session.userId },
  });
  if (existing) {
    return existing;
  }

  const clerkUser = await currentUser();
  const email =
    clerkUser?.emailAddresses.find(
      (item) => item.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress ??
    clerkUser?.emailAddresses[0]?.emailAddress ??
    `${session.userId}@users.local`;

  const name =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
    clerkUser?.username ||
    null;

  return prisma.user.create({
    data: {
      clerkUserId: session.userId,
      email,
      name,
      role: PlatformRole.RUNNER,
    },
  });
}

export async function requireLocalUser() {
  const user = await ensureLocalUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requirePlatformAdmin() {
  const user = await requireLocalUser();
  if (user.role !== PlatformRole.PLATFORM_ADMIN) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function getMembership(userId: string, organizationId: string) {
  return prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });
}

export async function requireOrgMember(organizationId: string) {
  const user = await requireLocalUser();
  const membership = await getMembership(user.id, organizationId);
  if (!membership) {
    throw new Error("FORBIDDEN");
  }
  return { user, membership };
}

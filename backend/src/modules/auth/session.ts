import type { MembershipRole } from '@prisma/client';

export const SESSION_COOKIE = 'atoms_session';

export type SessionUser = {
  sessionId: string;
  userId: string;
  email: string;
  workspaceId: string;
  role: MembershipRole;
};

export type RequestWithSession = {
  cookies?: Record<string, string>;
  sessionUser?: SessionUser;
};

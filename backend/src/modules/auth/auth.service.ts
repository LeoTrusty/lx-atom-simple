import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import { newId } from '@atoms/shared';
import type { Env } from '../../config/env';
import { PrismaService } from '../../infra/db/prisma.service';
import { MailService } from '../../infra/mail/mail.service';
import { ApiError } from '../../http/api-error';
import type { SessionUser } from './session';

const MAGIC_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly mail: MailService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async startMagicLink(email: string): Promise<{ ok: true; stubUrl?: string }> {
    const normalized = email.trim().toLowerCase();
    if (!normalized) return { ok: true };

    const token = randomBytes(24).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await this.prisma.magicLinkToken.create({
      data: {
        id: newId(),
        tokenHash,
        userEmail: normalized,
        exp: new Date(Date.now() + MAGIC_TTL_MS),
      },
    });

    const app = this.config.get('APP_ORIGIN', { infer: true }).replace(/\/$/, '');
    const stubUrl = `${app}/login?token=${token}`;
    await this.mail.sendMagicLink(normalized, stubUrl);
    const expose =
      this.config.get('MAIL_DRIVER', { infer: true }) === 'stub'
        ? { stubUrl }
        : {};
    return { ok: true, ...expose };
  }

  async consumeMagicLink(
    token: string,
  ): Promise<{ sessionId: string; me: { userId: string; email: string } }> {
    if (!token.trim()) {
      throw new ApiError('UNAUTHENTICATED', 'Missing token');
    }
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const row = await this.prisma.magicLinkToken.findUnique({
      where: { tokenHash },
    });
    if (!row || row.usedAt || row.exp.getTime() < Date.now()) {
      throw new ApiError('UNAUTHENTICATED', 'Magic link invalid or expired');
    }

    const email = row.userEmail;
    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await this.prisma.user.create({
        data: { id: newId(), email },
      });
      const workspace = await this.prisma.workspace.create({
        data: { id: newId(), name: '默认工作区' },
      });
      await this.prisma.membership.create({
        data: {
          workspaceId: workspace.id,
          userId: user.id,
          role: 'owner',
        },
      });
    }

    await this.prisma.magicLinkToken.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    });

    const sessionId = newId();
    await this.prisma.session.create({
      data: {
        id: sessionId,
        userId: user.id,
        exp: new Date(Date.now() + SESSION_TTL_MS),
        csrfSecret: randomBytes(16).toString('hex'),
      },
    });

    return {
      sessionId,
      me: { userId: user.id, email: user.email },
    };
  }

  async logout(sessionId: string | undefined): Promise<void> {
    if (!sessionId) return;
    await this.prisma.session.deleteMany({ where: { id: sessionId } });
  }

  async resolveSession(sessionId: string): Promise<SessionUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });
    if (!session || session.exp.getTime() < Date.now()) {
      return null;
    }
    const membership = await this.prisma.membership.findFirst({
      where: { userId: session.userId },
      orderBy: { workspaceId: 'asc' },
    });
    if (!membership) return null;
    return {
      sessionId: session.id,
      userId: session.userId,
      email: session.user.email,
      workspaceId: membership.workspaceId,
      role: membership.role,
    };
  }

  async me(user: SessionUser) {
    return { userId: user.userId, email: user.email };
  }
}

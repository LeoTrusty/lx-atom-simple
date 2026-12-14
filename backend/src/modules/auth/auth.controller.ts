import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import type { Env } from '../../config/env';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { SessionGuard } from './session.guard';
import { SESSION_COOKIE, type SessionUser } from './session';

function originOf(url: string): string {
  return new URL(url).origin;
}

@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  @Post('auth/magic-link')
  magicLink(@Body() body: { email?: string }) {
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email) {
      return { ok: true };
    }
    return this.auth.startMagicLink(email);
  }

  @Post('auth/magic-link/consume')
  async consume(
    @Body() body: { token?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const out = await this.auth.consumeMagicLink(body.token ?? '');
    const appOrigin = originOf(this.config.get('APP_ORIGIN', { infer: true }));
    const apiOrigin = originOf(
      this.config.get('PUBLIC_API_BASE', { infer: true }),
    );
    const crossSite = appOrigin !== apiOrigin;
    res.cookie(SESSION_COOKIE, out.sessionId, {
      httpOnly: true,
      // App ↔ API on different hosts (e.g. two tunnels) needs None+Secure.
      sameSite: crossSite ? 'none' : 'lax',
      secure:
        crossSite ||
        this.config.get('NODE_ENV', { infer: true }) === 'production',
      path: '/',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    return { me: out.me };
  }

  @Post('auth/logout')
  @HttpCode(204)
  @UseGuards(SessionGuard)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(req.cookies?.[SESSION_COOKIE]);
    const appOrigin = originOf(this.config.get('APP_ORIGIN', { infer: true }));
    const apiOrigin = originOf(
      this.config.get('PUBLIC_API_BASE', { infer: true }),
    );
    const crossSite = appOrigin !== apiOrigin;
    res.clearCookie(SESSION_COOKIE, {
      path: '/',
      sameSite: crossSite ? 'none' : 'lax',
      secure:
        crossSite ||
        this.config.get('NODE_ENV', { infer: true }) === 'production',
    });
  }

  @Get('me')
  @UseGuards(SessionGuard)
  me(@CurrentUser() user: SessionUser) {
    return this.auth.me(user);
  }
}

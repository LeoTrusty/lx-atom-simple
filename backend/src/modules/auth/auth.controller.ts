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

/** SameSite "site" key: scheme + hostname (port ignored). */
function siteKey(url: string): string {
  const u = new URL(url);
  return `${u.protocol}//${u.hostname}`;
}

function sessionCookieAttrs(appOriginUrl: string, apiBaseUrl: string) {
  const app = new URL(appOriginUrl);
  const api = new URL(apiBaseUrl);
  // Different hosts (e.g. two tunnels) → cross-site; same host different ports → same-site.
  const crossSite = siteKey(appOriginUrl) !== siteKey(apiBaseUrl);
  const https =
    app.protocol === 'https:' || api.protocol === 'https:';
  // SameSite=None requires Secure; only use that when HTTPS is actually in play.
  const sameSite = crossSite && https ? ('none' as const) : ('lax' as const);
  const secure = https;
  return { sameSite, secure };
}

@Controller()
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  private cookieAttrs() {
    return sessionCookieAttrs(
      this.config.get('APP_ORIGIN', { infer: true }),
      this.config.get('PUBLIC_API_BASE', { infer: true }),
    );
  }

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
    const { sameSite, secure } = this.cookieAttrs();
    res.cookie(SESSION_COOKIE, out.sessionId, {
      httpOnly: true,
      sameSite,
      secure,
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
    const { sameSite, secure } = this.cookieAttrs();
    res.clearCookie(SESSION_COOKIE, {
      path: '/',
      sameSite,
      secure,
    });
  }

  @Get('me')
  @UseGuards(SessionGuard)
  me(@CurrentUser() user: SessionUser) {
    return this.auth.me(user);
  }
}

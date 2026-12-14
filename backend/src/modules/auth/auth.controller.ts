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
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { SessionGuard } from './session.guard';
import { SESSION_COOKIE, type SessionUser } from './session';

@Controller()
export class AuthController {
  constructor(private readonly auth: AuthService) {}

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
    res.cookie(SESSION_COOKIE, out.sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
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
    res.clearCookie(SESSION_COOKIE, { path: '/' });
  }

  @Get('me')
  @UseGuards(SessionGuard)
  me(@CurrentUser() user: SessionUser) {
    return this.auth.me(user);
  }
}

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RequestWithSession, SessionUser } from './session';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SessionUser => {
    const req = ctx.switchToHttp().getRequest<RequestWithSession>();
    return req.sessionUser!;
  },
);

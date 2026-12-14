import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ApiError } from '../../http/api-error';
import { AuthService } from './auth.service';
import { SESSION_COOKIE, type RequestWithSession } from './session';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequestWithSession>();
    const sid = req.cookies?.[SESSION_COOKIE];
    if (!sid) {
      throw new ApiError('UNAUTHENTICATED', 'Not signed in');
    }
    const user = await this.auth.resolveSession(sid);
    if (!user) {
      throw new ApiError('UNAUTHENTICATED', 'Session expired');
    }
    req.sessionUser = user;
    return true;
  }
}

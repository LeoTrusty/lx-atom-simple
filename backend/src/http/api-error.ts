import { HttpException, HttpStatus } from '@nestjs/common';
import type { ApiErrorBody, ApiErrorCode } from '@atoms/shared';

const CODE_STATUS: Partial<Record<ApiErrorCode, HttpStatus>> = {
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  FORBIDDEN: HttpStatus.FORBIDDEN,
  KILL_GENERATE: HttpStatus.FORBIDDEN,
  KILL_PUBLISH: HttpStatus.FORBIDDEN,
  POLICY_DENIED: HttpStatus.FORBIDDEN,
  NOT_FOUND: HttpStatus.NOT_FOUND,
  TASK_BUSY: HttpStatus.CONFLICT,
  NO_PREVIEW: HttpStatus.CONFLICT,
  LIVE_ALREADY_CURRENT: HttpStatus.CONFLICT,
  CLARIFY_REQUIRED: HttpStatus.BAD_REQUEST,
  INVALID_KIND: HttpStatus.BAD_REQUEST,
  RATE_LIMITED: HttpStatus.TOO_MANY_REQUESTS,
};

export class ApiError extends HttpException {
  constructor(
    code: ApiErrorCode | string,
    message: string,
    opts?: { retryable?: boolean; status?: HttpStatus; extra?: Record<string, unknown> },
  ) {
    const status =
      opts?.status ??
      CODE_STATUS[code as ApiErrorCode] ??
      HttpStatus.BAD_REQUEST;
    const body: ApiErrorBody & Record<string, unknown> = {
      error: {
        code,
        message,
        retryable: opts?.retryable ?? false,
      },
      ...(opts?.extra ?? {}),
    };
    super(body, status);
  }
}

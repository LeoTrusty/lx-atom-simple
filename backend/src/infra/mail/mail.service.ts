import { Injectable, Logger } from '@nestjs/common';

/** Internal test: stub magic-link delivery (log / return URL). No SMTP. */
@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);

  async sendMagicLink(email: string, consumeUrl: string): Promise<void> {
    const driver = process.env.MAIL_DRIVER ?? 'stub';
    if (driver === 'stub') {
      this.log.log(`[stub magic-link] to=${email} url=${consumeUrl}`);
      return;
    }
    throw new Error(`mail driver not wired: ${driver}`);
  }
}

import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import type { Env } from './config/env';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService<Env, true>);

  app.setGlobalPrefix('v1');
  // Preview/live HTML is embedded by App (different origin/port). Default
  // helmet frameguard SAMEORIGIN + CORP same-origin blank the Studio iframe.
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: false,
    }),
  );
  app.use(cookieParser(config.get('COOKIE_SECRET', { infer: true })));
  app.enableCors({
    origin: config.get('APP_ORIGIN', { infer: true }),
    credentials: true,
  });

  await app.listen(config.get('PORT', { infer: true }));
}
void bootstrap();

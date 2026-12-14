import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { WorkspaceModule } from './modules/workspace/workspace.module';
import { ProjectModule } from './modules/project/project.module';
import { BuildModule } from './modules/build/build.module';
import { PublishModule } from './modules/publish/publish.module';
import { HostingModule } from './modules/hosting/hosting.module';
import { StudioModule } from './modules/studio/studio.module';
import { DbModule } from './infra/db/db.module';
import { MailModule } from './infra/mail/mail.module';
import { BlobModule } from './infra/blob/blob.module';
import { QueueModule } from './infra/queue/queue.module';
import { EventsModule } from './infra/events/events.module';
import { RedisModule } from './infra/redis/redis.module';
import { HealthController } from './http/health.controller';
import { validateEnv } from './config/env';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    DbModule,
    RedisModule,
    MailModule,
    BlobModule,
    QueueModule,
    EventsModule,
    AuthModule,
    WorkspaceModule,
    ProjectModule,
    BuildModule,
    PublishModule,
    HostingModule,
    StudioModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

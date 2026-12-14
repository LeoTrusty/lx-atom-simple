import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/** Same image, second entry: BullMQ worker for build + publish. */
async function bootstrap() {
  process.env.ATOMS_ROLE = 'worker';
  const app = await NestFactory.createApplicationContext(AppModule);
  // eslint-disable-next-line no-console
  console.log('[worker] started — BullMQ consumer (atoms-jobs)');
  // Keep process alive; AtomsWorkerService owns the Worker lifecycle.
  await new Promise<void>(() => {
    /* run until signal */
  });
  await app.close();
}
void bootstrap();

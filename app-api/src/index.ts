import 'dotenv/config';
import { app } from './application/app.ts';
import { runMigrations } from './database/migrate.ts';

const PORT = Number(process.env.PORT ?? 4000);

async function bootstrap(): Promise<void> {
  await runMigrations();
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start API', err);
  process.exit(1);
});

import { execSync } from 'child_process';
import path from 'path';

export default async function globalSetup(): Promise<void> {
  require('./setupEnv');
  execSync('npx prisma migrate deploy', {
    cwd: path.resolve(__dirname, '../..'),
    env: process.env,
    stdio: 'ignore',
  });
}

import assert from 'node:assert/strict';
import { db } from '../../src/lib/db';
import { ensureAdminUser } from '../../src/lib/adminBootstrap';

async function main() {
  await db.user.deleteMany();

  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD;

  await ensureAdminUser(db);

  const userCount = await db.user.count();
  assert.equal(userCount, 0, 'No admin should be created when admin env vars are missing');

  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

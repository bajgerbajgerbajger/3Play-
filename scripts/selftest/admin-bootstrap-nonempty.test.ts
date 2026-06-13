import assert from 'node:assert/strict';
import { db } from '../../src/lib/db';
import { ensureAdminUser } from '../../src/lib/adminBootstrap';

async function main() {
  await db.user.deleteMany();

  await db.user.create({
    data: {
      email: 'user@example.com',
      password: 'x',
      role: 'USER',
      name: 'User',
    },
  });

  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD;

  await ensureAdminUser(db);

  const admin = await db.user.findUnique({ where: { email: 'admin@3play.com' } });
  assert.equal(admin, null, 'No fallback admin should be created when env vars are missing');

  const users = await db.user.findMany({ orderBy: { email: 'asc' } });
  assert.equal(users.length, 1, 'Existing users should remain untouched');
  assert.equal(users[0]?.email, 'user@example.com');
  assert.equal(users[0]?.role, 'USER');

  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

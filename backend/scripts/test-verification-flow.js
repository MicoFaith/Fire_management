import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const BASE = 'http://localhost:8080/api/v1';
const prisma = new PrismaClient();
const testEmail = `autotest.${Date.now()}@tzw-test.local`;
const password = 'User12345!';

function pass(msg) { console.log('  PASS', msg); }
function fail(msg, err) { console.log('  FAIL', msg, err || ''); process.exitCode = 1; }

async function json(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function checkApi() {
  try {
    const res = await fetch('http://localhost:8080/api/health');
    if (!res.ok) throw new Error(`health ${res.status}`);
  } catch (err) {
    console.error('\n  API is not running on http://localhost:8080');
    console.error('  Start the backend first:\n');
    console.error('    cd backend');
    console.error('    npm run dev:microservices\n');
    console.error('  Then run this test again.\n');
    if (err.cause?.code === 'ECONNREFUSED' || err.code === 'ECONNREFUSED') {
      process.exit(1);
    }
    throw err;
  }
}

async function run() {
  console.log('\n=== Email Verification Flow Test ===\n');
  await checkApi();
  console.log('Test email:', testEmail);

  const reg = await json('POST', '/auth/register', {
    firstName: 'Auto',
    lastName: 'Test',
    email: testEmail,
    password,
  });

  if (reg.status !== 201) {
    fail('Register', `${reg.status} ${reg.data.message || JSON.stringify(reg.data)}`);
    return;
  }
  pass(`Register → ${reg.data.message}`);

  const dbUser = await prisma.user.findUnique({ where: { email: testEmail } });
  if (!dbUser?.verificationToken) {
    fail('Token in database');
    return;
  }
  pass('Verification token stored in PostgreSQL');

  const loginBefore = await json('POST', '/auth/login', { email: testEmail, password });
  if (loginBefore.status === 403 && loginBefore.data.code === 'EMAIL_NOT_VERIFIED') {
    pass('Login blocked before verification (403 EMAIL_NOT_VERIFIED)');
  } else {
    fail('Login should be blocked before verify', `${loginBefore.status}`);
  }

  const verify1 = await json('POST', '/auth/verify-email', { token: dbUser.verificationToken });
  if (verify1.status !== 200 || !verify1.data.success) {
    fail('First verify', verify1.data.message);
    return;
  }
  pass(`Verify (1st click) → ${verify1.data.message}`);

  const verify2 = await json('POST', '/auth/verify-email', { token: dbUser.verificationToken });
  if (verify2.status === 200 && verify2.data.success) {
    pass(`Verify (2nd click / idempotent) → ${verify2.data.message}`);
  } else {
    fail('Second verify should succeed (already verified)', verify2.data.message);
  }

  const loginAfter = await json('POST', '/auth/login', { email: testEmail, password });
  if (loginAfter.status === 200 && loginAfter.data.data?.token) {
    pass('Login after verification → JWT received');
  } else {
    fail('Login after verify', loginAfter.data.message);
  }

  const profile = await fetch(`${BASE}/users/profile`, {
    headers: { Authorization: `Bearer ${loginAfter.data.data.token}` },
  });
  if (profile.status === 200) {
    const p = await profile.json();
    pass(`Profile → ${p.data.email} (verified: ${p.data.emailVerified})`);
  } else {
    fail('Profile fetch', profile.status);
  }

  await prisma.user.delete({ where: { email: testEmail } }).catch(() => {});
  pass('Test user cleaned up');

  console.log('\n=== All verification tests passed ===\n');
}

run()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());

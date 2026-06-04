const BASE = 'http://localhost:8080/api/v1';
const results = [];
let token = '';
let adminId = '';
let extinguisherId = '';

function pass(name) { results.push({ name, ok: true }); }
function fail(name, err) { results.push({ name, ok: false, err: String(err) }); }

async function req(method, path, body, auth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data };
}

async function checkApi() {
  try {
    const res = await fetch('http://localhost:8080/api/health');
    if (!res.ok) throw new Error(`health ${res.status}`);
  } catch (err) {
    console.error('\n  API is not running on http://localhost:8080');
    console.error('  Start: cd backend && npm run dev:microservices\n');
    process.exit(1);
  }
}

async function run() {
  console.log('\n=== API TEST RESULTS ===\n');
  await checkApi();
  try {
    let r = await req('POST', '/auth/login', { email: 'admin@tzw.ltd', password: 'User12345!' }, false);
    if (r.status !== 200) throw new Error(`login ${r.status}`);
    token = r.data.data.token;
    adminId = r.data.data.user.id;
    pass('POST /auth/login');

    r = await req('GET', '/auth/validate');
    if (r.status !== 200 || !r.data.data.valid) throw new Error('validate');
    pass('GET /auth/validate');

    r = await req('POST', '/auth/register', {
      firstName: 'Test', lastName: 'User', email: `test${Date.now()}@test.com`, password: 'User12345!',
    }, false);
    if (r.status !== 201) throw new Error(`register ${r.status}`);
    pass('POST /auth/register');

    r = await req('POST', '/auth/register', {
      firstName: 'Dup', lastName: 'User', email: 'admin@tzw.ltd', password: 'User12345!',
    }, false);
    if (r.status !== 409) throw new Error(`duplicate expected 409 got ${r.status}`);
    pass('POST /auth/register duplicate → 409');

    r = await req('GET', '/users/profile');
    if (r.status !== 200) throw new Error('profile');
    pass('GET /users/profile');

    r = await req('GET', '/extinguishers');
    if (r.status !== 200 || !r.data.data?.length) throw new Error('extinguishers list');
    extinguisherId = r.data.data[0].id;
    pass('GET /extinguishers');

    r = await req('GET', `/extinguishers/${extinguisherId}`);
    if (r.status !== 200) throw new Error('extinguisher detail');
    pass('GET /extinguishers/:id');

    r = await req('POST', '/inspections/schedule', {
      extinguisherId,
      inspectionDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      inspectionTime: '11:00',
    });
    if (r.status !== 201) throw new Error(`schedule ${r.status}`);
    pass('POST /inspections/schedule');

    r = await req('GET', '/inspections');
    if (r.status !== 200) throw new Error('inspections list');
    pass('GET /inspections');

    r = await req('GET', '/maintenance');
    if (r.status !== 200) throw new Error('maintenance list');
    pass('GET /maintenance');

    r = await req('GET', '/reports/inventory');
    if (r.status !== 200 || r.data.data.total === undefined) throw new Error('inventory report');
    pass('GET /reports/inventory');

    r = await req('GET', '/reports/inspections');
    if (r.status !== 200) throw new Error('inspections report');
    pass('GET /reports/inspections');

    r = await req('GET', '/reports/compliance');
    if (r.status !== 200) throw new Error('compliance report');
    pass('GET /reports/compliance');

    r = await req('GET', '/reports/maintenance');
    if (r.status !== 200) throw new Error('maintenance report');
    pass('GET /reports/maintenance');

    r = await req('GET', '/reports/dashboard');
    if (r.status !== 200) throw new Error('dashboard report');
    pass('GET /reports/dashboard');

    r = await req('GET', '/notifications');
    if (r.status !== 200) throw new Error('notifications');
    pass('GET /notifications');

    r = await req('GET', '/users');
    if (r.status !== 200) throw new Error('users admin');
    pass('GET /users (admin)');

    // User role — should get 403 on admin users list
    const userLogin = await req('POST', '/auth/login', { email: 'user@tzw.ltd', password: 'User12345!' }, false);
    if (userLogin.status !== 200 || !userLogin.data?.data?.token) {
      throw new Error(`user login ${userLogin.status}`);
    }
    const userToken = userLogin.data.data.token;
    const oldToken = token;
    token = userToken;
    r = await req('GET', '/users');
    token = oldToken;
    if (r.status !== 403) throw new Error(`user RBAC expected 403 got ${r.status}`);
    pass('GET /users (user) → 403 RBAC');

    // Unauthenticated
    const noAuth = await fetch(`${BASE}/extinguishers`);
    if (noAuth.status !== 401) throw new Error(`no auth expected 401 got ${noAuth.status}`);
    pass('GET /extinguishers without token → 401');

    // CSV export
    const csvRes = await fetch(`${BASE}/reports/export/csv/inventory`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (csvRes.status !== 200) throw new Error(`csv export ${csvRes.status}`);
    pass('GET /reports/export/csv/inventory');

    // Health
    const health = await fetch('http://localhost:8080/api/health');
    if (health.status !== 200) throw new Error('health');
    pass('GET /api/health');

  } catch (e) {
    fail('UNEXPECTED', e.message || e);
  }

  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  results.forEach((r) => console.log(r.ok ? '  PASS' : '  FAIL', r.name, r.err || ''));
  console.log(`\n${passed}/${results.length} passed`);
  if (failed.length) process.exit(1);
}

run();

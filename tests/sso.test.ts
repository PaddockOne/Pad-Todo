import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { api } from '../src/server/routes/api';
import { ssoConfig } from '../src/server/sso';

const secret = randomBytes(32).toString('base64url');
const publicHub = 'https://hub.example.org';
const appUrl = 'https://todo.example.org';
test('la connexion unique refuse les configurations incomplètes ou non sûres', () => {
  assert.equal(ssoConfig({}), null);
  const preset = { PAD_SSO_URL: publicHub, PAD_SSO_SECRET: secret };
  assert.throws(() => ssoConfig({ PAD_SSO_URL: publicHub }));
  assert.throws(() => ssoConfig({ PAD_SSO_SECRET: secret }));
  assert.throws(() => ssoConfig({ PAD_SSO_INTERNAL_URL: publicHub }));
  for (const invalid of ['a'.repeat(31), 'b'.repeat(129), '!'.repeat(48)])
    assert.throws(() => ssoConfig({ ...preset, PAD_SSO_SECRET: invalid }));
  for (const url of [
    'http://hub.example.org',
    'https://user@hub.example.org',
    'http://localhost.example.org',
    publicHub + '/api',
    publicHub + '?service',
    publicHub + '#fragment',
  ]) {
    assert.throws(() => ssoConfig({ ...preset, PAD_SSO_URL: url }));
    assert.throws(() => ssoConfig({ ...preset, PAD_SSO_INTERNAL_URL: url }));
  }
  assert.equal(ssoConfig(preset)?.internal, publicHub);
});

test('PadHub reprend une session, contrôle chaque accès et ferme la session de la suite', async (t) => {
  const calls: string[] = [];
  const handle = randomBytes(32).toString('base64url');
  const code = randomBytes(32).toString('base64url');
  const user = { id: '123', login: 'alice' };
  let challenge = '';
  let status = 200;
  let expiresAt = Date.now() + 600000;
  const hub = express();
  hub.use(express.json());
  hub.use((req, res) => {
    calls.push(req.path);
    assert.equal(req.method, 'POST');
    assert.equal(req.get('Authorization'), 'Bearer ' + secret);
    assert.equal(req.body.client, 'todo');
    if (req.path === '/api/sso/exchange') {
      assert.equal(req.body.code, code);
      assert.equal(
        createHash('sha256').update(req.body.code_verifier).digest('base64url'),
        challenge,
      );
      res.json({ user, expiresAt, handle });
      return;
    }
    assert.equal(req.body.handle, handle);
    if (status === 307) {
      res.redirect(status, '/unexpected');
    } else if (status !== 200 || req.path === '/api/sso/logout') {
      res.sendStatus(status === 200 ? 204 : status);
    } else res.json({ user, expiresAt });
  });
  const app = express();
  app.use('/api', api);
  async function listen(app: express.Express) {
    const server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    t.after(() => new Promise<void>((resolve) => server.close(() => resolve())));
    return 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  }
  const base = (await listen(app)) + '/api/auth';
  Object.assign(process.env, {
    APP_URL: appUrl,
    PAD_SSO_URL: publicHub,
    PAD_SSO_INTERNAL_URL: await listen(hub),
    PAD_SSO_SECRET: secret,
  });
  delete process.env['GITHUB_CLIENT_ID'];
  delete process.env['GITHUB_CLIENT_SECRET'];

  async function begin(prompt = 'none') {
    const start = await fetch(base + '/github?prompt=' + prompt, { redirect: 'manual' });
    assert.equal(start.status, 302);
    const url = new URL(start.headers.get('location')!);
    assert.equal(url.origin + url.pathname, publicHub + '/api/sso/authorize');
    assert.equal(url.searchParams.get('client'), 'todo');
    assert.equal(url.searchParams.get('prompt'), prompt);
    assert.ok(!url.href.includes(secret) && !url.searchParams.has('code_verifier'));
    challenge = url.searchParams.get('code_challenge')!;
    const cookie = start.headers.getSetCookie()[0];
    assert.match(cookie, /^__Host-padtodo-oauth=.*HttpOnly; Secure; SameSite=Lax/);
    const state = url.searchParams.get('state');
    return (query: string) =>
      fetch(base + '/callback?state=' + state + query, {
        redirect: 'manual',
        headers: { Cookie: cookie.split(';')[0] },
      });
  }
  const anonymous = await fetch(base + '/me');
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.headers.get('x-pad-sso'), '1');
  const silent = await begin();
  assert.equal(
    (await silent('&error=login_required')).headers.get('location'),
    appUrl + '/?auth=login_required',
  );
  const wrong = await begin();
  assert.equal(
    (await wrong('wrong&code=' + code)).headers.get('location'),
    appUrl + '/?auth=denied',
  );
  assert.equal(calls.length, 0);

  const callback = await begin('login');
  const result = await callback('&code=' + code);
  assert.equal(result.headers.get('location'), appUrl + '/?auth=connected');
  const cookie = result.headers
    .getSetCookie()
    .find((c) => c.startsWith('__Host-padtodo-session='))!;
  assert.match(cookie, /HttpOnly; Secure; SameSite=Lax/);
  assert.ok(!cookie.includes(handle));
  assert.equal((await callback('&code=' + code)).headers.get('location'), appUrl + '/?auth=denied');
  assert.deepEqual(calls, ['/api/sso/exchange']);

  const headers = { Cookie: cookie.split(';')[0], Origin: appUrl };
  for (let i = 0; i < 2; i++) {
    const me = await fetch(base + '/me', { headers });
    assert.deepEqual(await me.json(), { data: user });
    assert.equal(me.headers.get('x-pad-sso'), '1');
  }
  assert.deepEqual(calls.slice(-2), ['/api/sso/check', '/api/sso/check']);
  status = 307;
  assert.equal((await fetch(base + '/me', { headers })).status, 503);
  assert.equal(calls.at(-1), '/api/sso/check');
  status = 503;
  const signOut = () => fetch(base + '/logout', { headers, method: 'POST' });
  assert.equal((await signOut()).status, 503);
  status = 200;
  assert.equal((await signOut()).status, 204);
  assert.equal((await fetch(base + '/me', { headers })).status, 401);
  assert.deepEqual(calls.slice(-2), ['/api/sso/logout', '/api/sso/logout']);

  const renewed = await (await begin())('&code=' + code);
  headers.Cookie = renewed.headers
    .getSetCookie()
    .find((c) => c.startsWith('__Host-padtodo-session='))!
    .split(';')[0];
  status = 401;
  assert.equal((await fetch(base + '/me', { headers })).status, 401);
  status = 200;
  assert.equal((await fetch(base + '/me', { headers })).status, 401);
  expiresAt = Date.now() - 1;
  const expired = await (await begin())('&code=' + code);
  assert.equal(expired.headers.get('location'), appUrl + '/?auth=denied');
});

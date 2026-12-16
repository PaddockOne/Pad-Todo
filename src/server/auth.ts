import { Router, type Request, type RequestHandler } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { ApiError } from './errors';
import * as sso from './sso';
import { actorContext, type Actor } from './actor';
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const opaque = () => randomBytes(32).toString('base64url');
type Session = { actor: Actor; token: string; expires: number; checked: number; clientId: string };
const sessions = new Map<string, Session>();
const pending = new Map<string, { verifier: string; expires: number; clientId: string }>();
function prune() {
  for (const [id, value] of sessions) if (value.expires <= Date.now()) sessions.delete(id);
  for (const [id, value] of pending) if (value.expires <= Date.now()) pending.delete(id);
}
function config() {
  const origin = new URL(process.env['APP_URL'] || 'http://localhost:4000');
  if (
    (origin.protocol !== 'https:' &&
      !(
        origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
      )) ||
    origin.username ||
    origin.password ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash
  )
    throw new ApiError(503, 'APP_URL doit être une origine HTTPS (HTTP autorisé en local).');
  const hub = sso.ssoConfig();
  const clientId = hub ? 'padhub:' + hub.origin : process.env['GITHUB_CLIENT_ID'] || '';
  const clientSecret = process.env['GITHUB_CLIENT_SECRET'] || '';
  if (!hub && (!clientId.startsWith('Iv') || !clientSecret))
    throw new ApiError(503, 'Configurez la GitHub App sur le serveur.');
  const secure = origin.protocol === 'https:';
  const prefix = hub && secure ? '__Host-padtodo-' : 'padtodo-';
  return {
    origin: origin.origin,
    clientId,
    clientSecret,
    hub,
    sessionCookie: prefix + 'session',
    loginCookie: prefix + 'oauth',
    options: { httpOnly: true, secure, sameSite: 'lax' as const, path: '/' },
  };
}
function cookie(req: Request, name: string) {
  return req.headers.cookie
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith(name + '='))
    ?.slice(name.length + 1);
}
async function github(path: string, token: string) {
  let response: Response;
  try {
    response = await fetch('https://api.github.com' + path, {
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'PadTodo',
      },
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    });
  } catch {
    throw new ApiError(502, 'GitHub est temporairement indisponible.');
  }
  if ([401, 403, 404].includes(response.status))
    throw new ApiError(403, 'Accès GitHub refusé ou révoqué.');
  if (!response.ok) throw new ApiError(502, 'GitHub est temporairement indisponible.');
  return response.json();
}
async function access(token: string) {
  const repo = await github('/repos/PaddockOne/Paddock-one', token);
  if (repo.private !== true || repo.permissions?.pull !== true)
    throw new ApiError(403, 'Accès au dépôt privé PaddockOne/Paddock-one requis.');
}
async function exchange(c: ReturnType<typeof config>, code: string, verifier: string) {
  if (c.hub) return sso.exchange(c.hub, code, verifier);
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: c.clientId,
      client_secret: c.clientSecret,
      code,
      redirect_uri: c.origin + '/api/auth/callback',
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  });
  const result = await response.json();
  if (!response.ok || typeof result.access_token !== 'string')
    throw new ApiError(403, 'Connexion refusée.');
  await access(result.access_token);
  const user = await github('/user', result.access_token);
  if (!Number.isSafeInteger(user.id) || typeof user.login !== 'string')
    throw new ApiError(502, 'Identité GitHub invalide.');

  const age = Math.min(Number(result.expires_in) || 28800, 28800);
  if (age <= 0) throw new ApiError(403, 'Jeton expiré.');
  return {
    actor: { id: String(user.id), login: user.login },
    token: result.access_token as string,
    expires: Date.now() + age * 1000,
  };
}
export const auth = Router();
auth.use((_req, res, next) => {
  res.set('Referrer-Policy', 'no-referrer');
  next();
});
auth.get('/github', (req, res) => {
  const c = config();
  prune();
  if (pending.size >= 1000)
    throw new ApiError(429, 'Trop de connexions en cours. Réessayez dans quelques minutes.');
  const state = opaque(),
    verifier = opaque();
  pending.set(hash(state), { verifier, expires: Date.now() + 600000, clientId: c.clientId });
  res.cookie(c.loginCookie, state, { ...c.options, maxAge: 600000 });
  const url = new URL(
    c.hub ? c.hub.origin + '/api/sso/authorize' : 'https://github.com/login/oauth/authorize',
  );
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'));
  if (c.hub) {
    url.searchParams.set('client', 'todo');
    url.searchParams.set('prompt', req.query['prompt'] === 'none' ? 'none' : 'login');
  } else {
    url.searchParams.set('client_id', c.clientId);
    url.searchParams.set('redirect_uri', c.origin + '/api/auth/callback');
    url.searchParams.set('code_challenge_method', 'S256');
  }
  res.redirect(url.href);
});
auth.get('/callback', async (req, res) => {
  const c = config();
  const state = cookie(req, c.loginCookie);
  const flow = state ? pending.get(hash(state)) : undefined;
  if (state) pending.delete(hash(state));
  res.clearCookie(c.loginCookie, c.options);
  try {
    if (
      !state ||
      state !== req.query['state'] ||
      !flow ||
      flow.expires <= Date.now() ||
      flow.clientId !== c.clientId
    )
      throw new ApiError(400, 'Connexion expirée.');
    if (c.hub && req.query['error'] === 'login_required') {
      res.redirect(c.origin + '/?auth=login_required');
      return;
    }
    const code = req.query['code'];
    if (typeof code !== 'string' || !code || req.query['error'])
      throw new ApiError(400, 'Connexion refusée.');
    const grant = await exchange(c, code, flow.verifier);
    const raw = opaque();
    prune();
    if (sessions.size >= 10000) throw new ApiError(503, 'Trop de sessions actives.');
    const previous = cookie(req, c.sessionCookie);
    if (previous) sessions.delete(hash(previous));
    sessions.set(hash(raw), { ...grant, checked: Date.now(), clientId: c.clientId });
    res.cookie(c.sessionCookie, raw, { ...c.options, maxAge: grant.expires - Date.now() });
    res.redirect(c.origin + (c.hub ? '/?auth=connected' : '/'));
  } catch (e) {
    const unavailable = c.hub && e instanceof ApiError && e.status === 503;
    res.redirect(c.origin + (unavailable ? '/?auth=unavailable' : '/?auth=denied'));
  }
});
auth.post('/logout', async (req, res) => {
  const c = config();
  const raw = cookie(req, c.sessionCookie);
  if (c.hub) {
    const session = raw ? sessions.get(hash(raw)) : undefined;
    if (!session || session.clientId !== c.clientId) throw new ApiError(401, 'Session inconnue.');
    await sso.logout(c.hub, session.token);
  }
  if (raw) sessions.delete(hash(raw));
  res.clearCookie(c.sessionCookie, c.options);
  res.status(204).end();
});
export const requireActor: RequestHandler = async (req, res, next) => {
  const c = config();
  if (c.hub && req.path === '/auth/me') res.set('X-Pad-SSO', '1');
  prune();
  const raw = cookie(req, c.sessionCookie);
  const session = raw ? sessions.get(hash(raw)) : undefined;
  if (!raw || !session || session.clientId !== c.clientId)
    throw new ApiError(401, c.hub ? 'Connectez-vous avec PadHub.' : 'Connectez-vous avec GitHub.');
  // PadHub gère le cache GitHub et valide chaque requête pour propager la déconnexion.
  if (c.hub || Date.now() - session.checked >= 60000) {
    try {
      if (c.hub) await sso.check(c.hub, session.token, session.actor);
      else await access(session.token);
      if (sessions.get(hash(raw)) !== session || session.expires <= Date.now())
        throw new ApiError(401, 'Session expirée.');
      session.checked = Date.now();
    } catch (e) {
      if (e instanceof ApiError && [401, 403].includes(e.status)) sessions.delete(hash(raw));
      throw e;
    }
  }
  res.locals['actor'] = session.actor;
  res.locals['sessionExpires'] = session.expires;
  actorContext.run(session.actor, next);
};

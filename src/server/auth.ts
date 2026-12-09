import { Router, type Request, type RequestHandler } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { ApiError } from './errors';
import { actorContext, type Actor } from './actor';
export const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const opaque = () => randomBytes(32).toString('base64url');
const cookieName = 'padtodo-session';
type Session = { actor: Actor; token: string; expires: number; checked: number; clientId: string };
const sessions = new Map<string, Session>();
const pending = new Map<string, { verifier: string; expires: number }>();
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
  const clientId = process.env['GITHUB_CLIENT_ID'] || '';
  const clientSecret = process.env['GITHUB_CLIENT_SECRET'] || '';
  if (!clientId.startsWith('Iv') || !clientSecret)
    throw new ApiError(503, 'Configurez la GitHub App sur le serveur.');
  return { origin: origin.origin, clientId, clientSecret };
}
function cookie(req: Request, name: string) {
  return req.headers.cookie
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith(name + '='))
    ?.slice(name.length + 1);
}
function options() {
  return {
    httpOnly: true,
    secure: config().origin.startsWith('https:'),
    sameSite: 'lax' as const,
    path: '/',
  };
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
export const auth = Router();
auth.get('/github', (req, res) => {
  const c = config();
  prune();
  if (pending.size >= 1000)
    throw new ApiError(429, 'Trop de connexions en cours. Réessayez dans quelques minutes.');
  const state = opaque(),
    verifier = opaque();
  pending.set(hash(state), { verifier, expires: Date.now() + 600000 });
  res.cookie('padtodo-oauth', state, { ...options(), maxAge: 600000 });
  const url = new URL('https://github.com/login/oauth/authorize');
  for (const [k, v] of Object.entries({
    client_id: c.clientId,
    redirect_uri: c.origin + '/api/auth/callback',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  }))
    url.searchParams.set(k, v);
  res.redirect(url.href);
});
auth.get('/callback', async (req, res) => {
  const c = config();
  const state = cookie(req, 'padtodo-oauth');
  const flow = state ? pending.get(hash(state)) : undefined;
  if (state) pending.delete(hash(state));
  res.clearCookie('padtodo-oauth', options());
  try {
    if (
      !state ||
      state !== req.query['state'] ||
      !flow ||
      flow.expires <= Date.now() ||
      typeof req.query['code'] !== 'string' ||
      req.query['error']
    )
      throw new ApiError(400, 'Connexion expirée.');
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: c.clientId,
        client_secret: c.clientSecret,
        code: req.query['code'],
        redirect_uri: c.origin + '/api/auth/callback',
        code_verifier: flow.verifier,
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
    const raw = opaque();
    const age = Math.min(Number(result.expires_in) || 28800, 28800);
    if (age <= 0) throw new ApiError(403, 'Jeton expiré.');
    prune();
    if (sessions.size >= 10000) throw new ApiError(503, 'Trop de sessions actives.');
    const previous = cookie(req, cookieName);
    if (previous) sessions.delete(hash(previous));
    sessions.set(hash(raw), {
      actor: { id: String(user.id), login: user.login },
      token: result.access_token,
      expires: Date.now() + age * 1000,
      checked: Date.now(),
      clientId: c.clientId,
    });
    res.cookie(cookieName, raw, { ...options(), maxAge: age * 1000 });
    res.redirect(c.origin + '/');
  } catch {
    res.redirect(c.origin + '/?auth=denied');
  }
});
auth.post('/logout', (req, res) => {
  const raw = cookie(req, cookieName);
  if (raw) sessions.delete(hash(raw));
  res.clearCookie(cookieName, options());
  res.status(204).end();
});
export const requireActor: RequestHandler = async (req, res, next) => {
  const c = config();
  prune();
  const raw = cookie(req, cookieName);
  const session = raw ? sessions.get(hash(raw)) : undefined;
  if (!session || session.clientId !== c.clientId)
    throw new ApiError(401, 'Connectez-vous avec GitHub.');
  if (Date.now() - session.checked >= 60000) {
    try {
      await access(session.token);
      session.checked = Date.now();
    } catch (e) {
      if (e instanceof ApiError && e.status === 403 && raw) sessions.delete(hash(raw));
      throw e;
    }
  }
  res.locals['actor'] = session.actor;
  res.locals['sessionExpires'] = session.expires;
  actorContext.run(session.actor, next);
};

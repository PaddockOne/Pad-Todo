import { z } from 'zod';
import { ApiError } from './errors';
import type { Actor } from './actor';

function origin(value: string) {
  const url = URL.parse(value);
  const local = url && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  if (
    !url ||
    url.origin !== value.replace(/\/$/, '') ||
    !(url.protocol === 'https:' || (local && url.protocol === 'http:'))
  ) {
    throw new ApiError(503, 'Origine PadHub invalide. HTTPS requis hors boucle locale.');
  }
  return url.origin;
}

export function ssoConfig(env = process.env) {
  const url = env['PAD_SSO_URL'];
  const secret = env['PAD_SSO_SECRET'];
  const internal = env['PAD_SSO_INTERNAL_URL'];
  if (!url && !secret && !internal) return null;
  if (!url || !secret || !/^[a-zA-Z0-9_-]{32,128}$/.test(secret))
    throw new ApiError(503, 'Configurez PAD_SSO_URL et PAD_SSO_SECRET ensemble.');
  return { origin: origin(url), internal: origin(internal || url), secret };
}
type Hub = NonNullable<ReturnType<typeof ssoConfig>>;
const identity = z.object({
  user: z.object({ id: z.string().regex(/^[1-9]\d*$/), login: z.string().trim().min(1) }),
  expiresAt: z.number().int().positive(),
});
const grant = identity.extend({ handle: z.string().regex(/^[a-zA-Z0-9_-]{43}$/) });
const unavailable = () => new ApiError(503, 'PadHub est indisponible. Réessayez dans un instant.');
const expired = () => new ApiError(401, 'Session PadHub expirée ou révoquée.');

async function post(
  hub: Hub,
  action: 'exchange' | 'check' | 'logout',
  data: Record<string, string>,
) {
  try {
    const response = await fetch(hub.internal + '/api/sso/' + action, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + hub.secret, 'Content-Type': 'application/json' },
      body: JSON.stringify({ client: 'todo', ...data }),
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    });
    if ([401, 403].includes(response.status)) throw expired();
    if (action === 'logout' && response.status === 204) return;
    if (action === 'logout' || response.status !== 200) throw unavailable();
    return (await response.json()) as unknown;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw unavailable();
  }
}

export async function exchange(hub: Hub, code: string, verifier: string) {
  const result = grant.safeParse(await post(hub, 'exchange', { code, code_verifier: verifier }));
  if (!result.success) throw unavailable();
  const { handle, user, expiresAt } = result.data;
  if (expiresAt <= Date.now()) throw expired();
  return { actor: user, token: handle, expires: Math.min(expiresAt, Date.now() + 28800000) };
}

export async function check(hub: Hub, handle: string, actor: Actor) {
  const result = identity.safeParse(await post(hub, 'check', { handle }));
  if (!result.success) throw unavailable();
  if (result.data.expiresAt <= Date.now() || result.data.user.id !== actor.id) throw expired();
}

export async function logout(hub: Hub, handle: string) {
  await post(hub, 'logout', { handle });
}

import { test as base, expect, type BrowserContext } from '@playwright/test';
export async function authenticate(context: BrowserContext, origin: string, user = 'alice') {
  const start = await context.request.get(origin + '/api/auth/github', { maxRedirects: 0 });
  const state = new URL(start.headers()['location']).searchParams.get('state');
  await context.request.get(origin + '/api/auth/callback?state=' + state + '&code=' + user, {
    maxRedirects: 0,
  });
  await context.setExtraHTTPHeaders({ Origin: origin });
}
export const test = base.extend({
  page: async ({ page, context, baseURL }, use) => {
    await authenticate(context, baseURL!);
    await use(page);
  },
});
export { expect };

export type { Page } from '@playwright/test';

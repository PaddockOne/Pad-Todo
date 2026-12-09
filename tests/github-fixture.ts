// Test-only GitHub transport. Never imported by application code.
const networkFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = String(input);
  if (url === 'https://github.com/login/oauth/access_token') {
    const code = JSON.parse(String(init?.body)).code;
    if (code === 'bad-code')
      return Response.json({ error: 'bad_verification_code' }, { status: 400 });
    return Response.json({ access_token: code, expires_in: 28800 });
  }
  if (url.startsWith('https://api.github.com/')) {
    const token = new Headers(init?.headers).get('Authorization')?.replace('Bearer ', '');
    if (token === 'denied') return Response.json({}, { status: 404 });
    if (url.endsWith('/user'))
      return Response.json({
        id: token === 'bob' ? 202 : 101,
        login: token === 'bob' ? 'bob' : 'alice',
      });
    return Response.json({ private: token !== 'public-repo', permissions: { pull: true } });
  }
  return networkFetch(input, init);
};

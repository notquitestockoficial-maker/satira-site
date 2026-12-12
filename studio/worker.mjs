const origin = 'https://satira.notquitestock.com.br';

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Método não permitido.', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const { pathname } = new URL(request.url);
    const isHome = pathname === '/' || pathname === '/index.html';
    const isAsset = /^\/(?:assets\/(?:aistudio\/)?|src\/assets\/images\/)[\w.-]+\.(?:css|js|jpg|png|webp)$/.test(pathname);
    if (!isHome && !isAsset) return new Response('Página não encontrada.', { status: 404 });

    const upstream = new URL(isHome ? '/sas/index.html' : `/sas${pathname}`, origin);
    const headers = new Headers();
    for (const name of ['if-none-match', 'if-modified-since']) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }

    const response = await fetch(upstream, { method: request.method, headers, redirect: 'error' });
    const outgoing = new Response(response.body, response);
    outgoing.headers.set('X-Content-Type-Options', 'nosniff');
    if (isHome) outgoing.headers.set('Cache-Control', 'public, max-age=120');
    return outgoing;
  },
};

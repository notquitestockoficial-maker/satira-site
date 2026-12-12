const siteFiles = 'https://raw.githubusercontent.com/notquitestockoficial-maker/satira-site/main/sas';
const mediaTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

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
    const asset = pathname.match(/^\/(?:assets\/(?:aistudio\/)?|src\/assets\/images\/)[\w.-]+\.(css|js|jpg|png|webp)$/);
    if (!isHome && !asset) return new Response('Página não encontrada.', { status: 404 });

    const upstream = siteFiles + (isHome ? '/index.html' : pathname);
    try {
      const file = await fetch(upstream, { method: request.method });
      if (file.status === 404) return new Response('Arquivo não encontrado.', { status: 404 });
      if (!file.ok) return new Response('Site temporariamente indisponível.', { status: 502 });

      return new Response(file.body, {
        headers: {
          'Content-Type': mediaTypes[isHome ? 'html' : asset[1]],
          'Cache-Control': 'public, max-age=120',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch (error) {
      console.error('Erro ao carregar arquivo público do SAS:', error);
      return new Response('Site temporariamente indisponível.', { status: 502 });
    }
  },
};

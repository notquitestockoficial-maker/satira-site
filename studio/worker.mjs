const siteFiles = 'https://raw.githubusercontent.com/notquitestockoficial-maker/satira-site/main/sas';
const mediaTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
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
    const asset = pathname.match(/^\/(?:assets\/(?:aistudio\/)?|src\/assets\/images\/|src\/assets\/videos\/)[\w.-]+\.(css|js|jpg|png|webp|mp4)$/);
    if (!isHome && !asset) return new Response('Página não encontrada.', { status: 404 });

    const upstream = siteFiles + (isHome ? '/index.html' : pathname);
    try {
      // Vídeos precisam de pedidos por partes (Range) para o navegador avançar e voltar no player.
      const range = request.headers.get('Range');
      const file = await fetch(upstream, { method: request.method, headers: range ? { Range: range } : {} });
      if (file.status === 404) return new Response('Arquivo não encontrado.', { status: 404 });
      if (!file.ok) return new Response('Site temporariamente indisponível.', { status: 502 });

      const headers = {
        'Content-Type': mediaTypes[isHome ? 'html' : asset[1]],
        'Cache-Control': asset?.[1] === 'mp4' ? 'public, max-age=3600' : 'public, max-age=120',
        'X-Content-Type-Options': 'nosniff',
        'Accept-Ranges': 'bytes',
      };
      for (const name of ['Content-Length', 'Content-Range']) {
        const value = file.headers.get(name);
        if (value) headers[name] = value;
      }
      return new Response(file.body, { status: file.status, headers });
    } catch (error) {
      console.error('Erro ao carregar arquivo público do SAS:', error);
      return new Response('Site temporariamente indisponível.', { status: 502 });
    }
  },
};

import {
  generateAuthenticationOptions, generateRegistrationOptions,
  verifyAuthenticationResponse, verifyRegistrationResponse
} from '@simplewebauthn/server';
import { buildPushPayload } from '@block65/webcrypto-web-push';
import { contaAtual, rotaConta } from './contas.mjs';

const encoder = new TextEncoder();
const sessionCookie = '__Host-satira';
const sessionSeconds = 14 * 86400;
const token = () => bytesToBase64(crypto.getRandomValues(new Uint8Array(32)));
const bytesToBase64 = bytes => new Uint8Array(bytes).toBase64({ alphabet: 'base64url', omitPadding: true });
const base64ToBytes = value => Uint8Array.fromBase64(value, { alphabet: 'base64url' });

function documentNumber(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.toUpperCase().replace(/[./\s-]/g, '');
  if (/^([0-9])\1+$/.test(code)) return null;
  if (/^\d{11}$/.test(code)) {
    const digit = length => {
      const sum = [...code.slice(0, length)].reduce((total, value, index) => total + Number(value) * (length + 1 - index), 0);
      const remainder = sum * 10 % 11;
      return remainder === 10 ? 0 : remainder;
    };
    return code.slice(-2) === `${digit(9)}${digit(10)}` ? `CPF:${code}` : null;
  }
  if (!/^[A-Z0-9]{12}\d{2}$/.test(code)) return null;
  const digit = length => {
    const sum = [...code.slice(0, length)].reduce((total, value, index) => total + (value.charCodeAt(0) - 48) * ((length - 1 - index) % 8 + 2), 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };
  return code.slice(-2) === `${digit(12)}${digit(13)}` ? `CNPJ:${code}` : null;
}

async function documentKey(value, secret) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return bytesToBase64(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

async function hash(value) {
  return bytesToBase64(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

function sessionHeader(value = '') {
  return `${sessionCookie}=${value}; Path=/; Max-Age=${value ? sessionSeconds : 0}; HttpOnly; Secure; SameSite=Strict`;
}

function sessionToken(request) {
  const part = request.headers.get('Cookie')?.split(';').map(cookie => cookie.trim()).find(cookie => cookie.startsWith(sessionCookie + '='));
  const value = part?.slice(sessionCookie.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(value || '') ? value : null;
}

async function sessionMember(db, sessionHash) {
  if (!sessionHash) return null;
  return db.prepare('SELECT m.id, m.name FROM sessions s JOIN members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires > ?')
    .bind(sessionHash, Date.now()).first();
}

async function startSession(db, id, previous) {
  const value = token();
  const insert = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await hash(value), id, Date.now() + sessionSeconds * 1000);
  if (previous) await db.batch([db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(previous), insert]);
  else await insert.run();
  return sessionHeader(value);
}

const pushHosts = /^(?:fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)?push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/i;
function pushEndpoint(value) {
  if (typeof value !== 'string' || value.length > 1800) return null;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.port && !url.username && !url.password && !url.hash && pushHosts.test(url.hostname)) return url.href;
  } catch { return null; }
  return null;
}

export function futureShows(config, now = Date.now()) {
  return (Array.isArray(config.shows) ? config.shows : []).filter(show =>
    typeof show?.title === 'string' && show.title.length > 0 && show.title.length <= 100 &&
    typeof show.venue === 'string' && show.venue.length > 0 && show.venue.length <= 100 &&
    typeof show.starts === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-03:00$/.test(show.starts) &&
    new Date(show.starts).getTime() > now &&
    typeof show.id === 'string' && /^[a-z0-9-]{1,48}$/.test(show.id)
  );
}

async function sendAlerts(env) {
  const db = env.MEMBERS;
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM challenges WHERE expires <= ?').bind(now),
    db.prepare('DELETE FROM sessions WHERE expires <= ?').bind(now),
    db.prepare('DELETE FROM conta_sessoes WHERE expires_at <= ?').bind(Date.now())
  ]);
  if (!env.VAPID_PUBLIC || !env.VAPID_PRIVATE) return;
  const config = await fetch(env.CONFIG_URL || new URL('/clube-config.json', env.SITE_ORIGIN), { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
  if (!config.ok) return;
  const shows = futureShows(await config.json(), now).sort((a, b) => a.starts.localeCompare(b.starts));
  const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
  let budget = 25;
  for (const show of shows) {
    if (!budget) break;
    const { results } = await db.prepare(`
      SELECT s.endpoint, s.subscription FROM subscriptions s
      WHERE NOT EXISTS (
        SELECT 1 FROM deliveries d WHERE d.endpoint = s.endpoint AND d.show_id = ?
        AND (d.sent = 1 OR d.retry_at > ?)
      )
      ORDER BY s.endpoint LIMIT ?
    `).bind(show.id, now, budget).all();
    budget -= results.length;
    await Promise.all(results.map(async row => {
      const endpoint = pushEndpoint(row.endpoint);
      if (!endpoint) return;
      try {
        const notification = {
          title: show.title,
          body: `${show.venue} · ${formatter.format(new Date(show.starts))}`,
          tag: `satira-${show.id}`,
          path: '/#ao-vivo'
        };
        const request = await buildPushPayload(
          { data: notification, options: { ttl: 86400 } },
          JSON.parse(row.subscription),
          { subject: env.SITE_ORIGIN, publicKey: env.VAPID_PUBLIC, privateKey: env.VAPID_PRIVATE }
        );
        const response = await fetch(endpoint, { ...request, redirect: 'error', signal: AbortSignal.timeout(8000) });
        if (response.status === 404 || response.status === 410) {
          await db.prepare('DELETE FROM subscriptions WHERE endpoint = ?').bind(endpoint).run();
          return;
        }
        if (response.ok) {
          await db.prepare('INSERT OR REPLACE INTO deliveries (endpoint, show_id) VALUES (?, ?)').bind(endpoint, show.id).run();
          return;
        }
      } catch { /* O adiamento dá lugar às demais inscrições na próxima execução. */ }
      await db.prepare(`
        INSERT INTO deliveries VALUES (?, ?, 0, ?)
        ON CONFLICT(endpoint, show_id) DO UPDATE SET retry_at = excluded.retry_at WHERE deliveries.sent = 0
      `).bind(endpoint, show.id, now + 900000).run();
    }));
  }
}

const AGENDA_BANDS = ['Aztral', 'Sátira', 'Sintonize'];
const lista = valor => String(valor || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean);
// Quem edita a agenda: ids em AGENDA_ADMINS ou e-mails de conta do site em AGENDA_ADMIN_EMAILS (segredo, fora do repositório).
const isAdmin = (env, member) => !!member && (lista(env.AGENDA_ADMINS).includes(String(member.id).toLowerCase())
  || (typeof member.email === 'string' && lista(env.AGENDA_ADMIN_EMAILS).includes(member.email.toLowerCase())));
const agendaText = (value, max) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';

/** Confere um show da agenda vindo do editor do site. Devolve o show limpo ou uma mensagem de erro. */
function agendaShow(data) {
  const date = agendaText(data.date, 10);
  const time = agendaText(data.time, 5);
  const band = AGENDA_BANDS.find(b => b === data.band);
  const title = agendaText(data.title, 80);
  const place = agendaText(data.place, 100);
  const address = agendaText(data.address, 160);
  let link = agendaText(data.link, 300);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + 'T12:00:00Z'))) return 'Informe uma data válida.';
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return 'Informe o horário como 19:30.';
  if (!band) return 'Escolha a banda.';
  if (title.length < 2) return 'Informe o nome do show.';
  if (place.length < 2) return 'Informe o local.';
  if (link) {
    try { const u = new URL(link); if (u.protocol !== 'https:') return 'O link precisa começar com https://'; link = u.href; }
    catch { return 'Link inválido.'; }
  }
  return { date, time, band, title, place, address, link };
}

function nomeCurto(nome) {
  const partes = String(nome || 'Fã').trim().split(/\s+/);
  return (partes[0].slice(0, 20) + (partes.length > 1 ? ' ' + partes.at(-1)[0].toUpperCase() + '.' : '')) || 'Fã';
}
function depoimento(data) {
  const texto = typeof data.texto === 'string' ? data.texto.normalize('NFC').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n').trim() : '';
  if (texto.length < 10 || texto.length > 600) return 'Escreva de 10 a 600 caracteres.';
  if (/(https?:\/\/|www\.|\.com\b|\.br\b)/i.test(texto)) return 'Links não são permitidos nos depoimentos.';
  const show = typeof data.show === 'string' ? data.show.trim().slice(0, 80) : '';
  const nota = data.nota == null || data.nota === '' ? null : Number(data.nota);
  if (nota !== null && !(Number.isInteger(nota) && nota >= 1 && nota <= 5)) return 'Nota inválida.';
  return { texto, show, nota };
}

export { documentNumber, pushEndpoint, agendaShow, depoimento, nomeCurto };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowedOrigins = [env.SITE_ORIGIN, 'https://aztral.com.br', 'https://www.aztral.com.br', 'https://sas.notquitestock.com.br', 'https://aztral.notquitestock.com.br'];
    const allowedOrigin = allowedOrigins.includes(origin) ? origin : env.SITE_ORIGIN;
    const sasLive = origin === 'https://aztral.notquitestock.com.br'
      && url.pathname === '/live' && request.method === 'GET';
    const headers = {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Cross-Origin-Resource-Policy': 'same-site',
      Vary: 'Origin'
    };
    if (allowedOrigins.includes(origin) || sasLive) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Credentials'] = 'true';
    }
    const response = (data, status = 200, cookie) => Response.json(data, { status, headers: cookie ? { ...headers, 'Set-Cookie': cookie } : headers });
    // Vídeos do site SAS: o Worker do site só entrega imagens, então os vídeos saem daqui, com pedidos por partes (Range).
    const media = url.pathname.match(/^\/midia\/([\w-]+\.mp4)$/);
    if (media && (request.method === 'GET' || request.method === 'HEAD')) {
      const range = request.headers.get('Range');
      const upstream = await fetch(`https://raw.githubusercontent.com/notquitestockoficial-maker/satira-site/main/sas/src/assets/videos/${media[1]}`, {
        method: request.method,
        headers: range ? { Range: range } : {},
        cf: { cacheEverything: true, cacheTtl: 3600 }
      });
      if (upstream.status === 404) return new Response('Vídeo não encontrado.', { status: 404 });
      if (!upstream.ok) return new Response('Vídeo indisponível.', { status: 502 });
      const mediaHeaders = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' };
      for (const name of ['Content-Length', 'Content-Range']) {
        const value = upstream.headers.get(name);
        if (value) mediaHeaders[name] = value;
      }
      return new Response(upstream.body, { status: upstream.status, headers: mediaHeaders });
    }
    if (url.pathname === '/health' && request.method === 'GET') {
      const ready = !!env.DOCUMENT_KEY && !!env.MEMBERS;
      return response({ ready, push: !!env.VAPID_PUBLIC && !!env.VAPID_PRIVATE }, ready ? 200 : 503);
    }
    if (!allowedOrigins.includes(origin) && !sasLive) return response({ error: 'Origem não autorizada.' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
      ...headers,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '3600'
    } });
    const db = env.MEMBERS;
    if (!db || !env.DOCUMENT_KEY) return response({ error: 'Clube temporariamente indisponível.' }, 503);
    const route = `${request.method} ${url.pathname}`;
    const rpID = new URL(allowedOrigin).hostname;

    try {
      const rawSession = sessionToken(request);
      const sessionHash = rawSession ? await hash(rawSession) : null;
      const getMember = () => sessionMember(db, sessionHash);
      if (route === 'GET /live') {
        if (!await getMember()) return response({ error: 'Entre no Clube para assistir.' }, 401);
        let live = null;
        try {
          const stream = new URL(env.MEMBERS_LIVE_URL);
          if (stream.protocol === 'https:' && !stream.username && !stream.password) live = stream.href;
        } catch { /* Sem transmissão configurada. */ }
        return response({ url: live });
      }
      if (route === 'GET /agenda') {
        const { results } = await db.prepare('SELECT id, date, time, band, title, place, address, link FROM agenda ORDER BY date DESC, time DESC LIMIT 300').all();
        return response({ shows: results });
      }
      if (route === 'GET /conta') return rotaConta(request, env, response);
      if (route === 'GET /depoimentos') {
        const quem = await contaAtual(request, env) ?? await getMember();
        const { results } = await db.prepare('SELECT id, autor_id, nome, texto, show, nota, criado FROM depoimentos ORDER BY criado DESC LIMIT 60').all();
        return response({ admin: isAdmin(env, quem), podeEnviar: !!quem,
          items: results.map(r => ({ id: r.id, nome: r.nome, texto: r.texto, show: r.show, nota: r.nota, criado: r.criado, meu: !!quem && r.autor_id === quem.id })) });
      }
      if (route === 'GET /session') {
        const member = await getMember();
        return response({ member, admin: isAdmin(env, member) || isAdmin(env, await contaAtual(request, env)), discount: member ? env.DESCONTO || null : null, pushKey: env.VAPID_PRIVATE ? env.VAPID_PUBLIC || null : null });
      }

      if (request.method !== 'POST' && request.method !== 'DELETE') return response({ error: 'Ação não encontrada.' }, 404);
      const limit = await env.ACTION_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!limit.success) return response({ error: 'Muitas tentativas. Tente de novo em um minuto.' }, 429);

      if (route === 'DELETE /session') {
        if (sessionHash) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(sessionHash).run();
        return response({}, 200, sessionHeader());
      }
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return response({ error: 'Formato inválido.' }, 415);
      if (Number(request.headers.get('Content-Length')) > 14000) return response({ error: 'Pedido muito grande.' }, 413);
      const raw = await request.text();
      if (raw.length > 14000) return response({ error: 'Pedido muito grande.' }, 413);
      let data;
      try { data = JSON.parse(raw); } catch { return response({ error: 'Pedido inválido.' }, 400); }
      if (!data || typeof data !== 'object') return response({ error: 'Pedido inválido.' }, 400);
      if (route === 'POST /conta') return rotaConta(request, env, response, data);

      if (route === 'POST /join/options') {
        const name = typeof data.name === 'string' ? data.name.trim().replace(/\s+/g, ' ') : '';
        const document = documentNumber(data.document);
        if (!document || name.length < 2 || name.length > 60) return response({ error: 'Confira o nome e o CPF ou CNPJ.' }, 400);
        const memberId = crypto.randomUUID();
        const options = await generateRegistrationOptions({
          rpName: 'Clube Sátira', rpID, userID: encoder.encode(memberId),
          userName: name, userDisplayName: name, attestationType: 'none',
          authenticatorSelection: { residentKey: 'required', userVerification: 'required' }
        });
        const id = token();
        await db.prepare('INSERT INTO challenges VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(id, 'join', options.challenge, memberId, await documentKey(document, env.DOCUMENT_KEY), name, Date.now() + 180000).run();
        return response({ id, options });
      }

      if (route === 'POST /login/options' || route === 'POST /delete/options') {
        const deleting = route === 'POST /delete/options';
        const member = deleting ? await getMember() : null;
        if (deleting && !member) return response({ error: 'Entre na sua conta.' }, 401);
        const options = await generateAuthenticationOptions({ rpID, userVerification: 'required' });
        const id = token();
        await db.prepare('INSERT INTO challenges VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(id, deleting ? 'delete' : 'login', options.challenge, member?.id || '', '', '', Date.now() + 180000).run();
        return response({ id, options });
      }

      if (['POST /join/verify', 'POST /login/verify', 'POST /delete/verify'].includes(route)) {
        const purpose = url.pathname.split('/')[1];
        if (!/^[A-Za-z0-9_-]{43}$/.test(data.id || '') || typeof data.credential?.id !== 'string') return response({ error: 'Chave de acesso inválida.' }, 400);
        const challenge = await db.prepare('DELETE FROM challenges WHERE id = ? AND expires > ? AND purpose = ? RETURNING *')
          .bind(data.id, Date.now(), purpose).first();
        if (!challenge) return response({ error: 'A tentativa expirou. Tente de novo.' }, 400);
        const verification = { expectedChallenge: challenge.challenge, expectedOrigin: allowedOrigin, expectedRPID: rpID, requireUserVerification: true };
        if (purpose === 'join') {
          const checked = await verifyRegistrationResponse({ ...verification, response: data.credential }).catch(() => null);
          if (!checked?.verified) return response({ error: 'Não foi possível validar a chave de acesso.' }, 400);
          const { credential } = checked.registrationInfo;
          const saved = await db.prepare('INSERT OR IGNORE INTO members VALUES (?, ?, ?, ?, ?, ?)')
            .bind(challenge.member_id, challenge.document_key, challenge.name, credential.id, bytesToBase64(credential.publicKey), credential.counter).run();
          if (!saved.meta.changes) return response({ error: 'Já existe uma conta com esse documento. Use Entrar.' }, 409);
          return response({ member: { id: challenge.member_id, name: challenge.name } }, 201, await startSession(db, challenge.member_id, sessionHash));
        }

        const member = await db.prepare('SELECT id, name, public_key, counter FROM members WHERE credential_id = ?').bind(data.credential.id).first();
        if (!member || (purpose === 'delete' && (challenge.member_id !== member.id || (await getMember())?.id !== member.id))) return response({ error: 'Chave de acesso inválida.' }, 400);
        const checked = await verifyAuthenticationResponse({
          ...verification, response: data.credential,
          credential: { id: data.credential.id, publicKey: base64ToBytes(member.public_key), counter: member.counter }
        }).catch(() => null);
        if (!checked?.verified) return response({ error: 'Não foi possível validar a chave de acesso.' }, 400);
        if (purpose === 'delete') {
          await db.prepare('DELETE FROM members WHERE id = ?').bind(member.id).run();
          return response({}, 200, sessionHeader());
        }
        await db.prepare('UPDATE members SET counter = MAX(counter, ?) WHERE id = ?').bind(checked.authenticationInfo.newCounter, member.id).run();
        return response({ member: { id: member.id, name: member.name } }, 200, await startSession(db, member.id, sessionHash));
      }

      if (route === 'POST /agenda' || route === 'DELETE /agenda') {
        const member = await getMember() ?? await contaAtual(request, env);
        if (!member) return response({ error: 'Entre na sua conta.' }, 401);
        if (!isAdmin(env, member)) return response({ error: 'Sua conta não tem permissão para editar a agenda.' }, 403);
        if (request.method === 'DELETE') {
          if (typeof data.id !== 'string' || !/^[\w-]{8,40}$/.test(data.id)) return response({ error: 'Show inválido.' }, 400);
          await db.prepare('DELETE FROM agenda WHERE id = ?').bind(data.id).run();
          return response({});
        }
        const show = agendaShow(data);
        if (typeof show === 'string') return response({ error: show }, 400);
        const id = typeof data.id === 'string' && /^[\w-]{8,40}$/.test(data.id) ? data.id : crypto.randomUUID();
        await db.prepare(`INSERT INTO agenda (id, date, time, band, title, place, address, link, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET date = excluded.date, time = excluded.time, band = excluded.band, title = excluded.title,
          place = excluded.place, address = excluded.address, link = excluded.link, updated_by = excluded.updated_by, updated_at = excluded.updated_at`)
          .bind(id, show.date, show.time, show.band, show.title, show.place, show.address, show.link, member.id, Date.now()).run();
        return response({ show: { id, ...show } });
      }
      if (route === 'POST /depoimentos' || route === 'DELETE /depoimentos') {
        const quem = await contaAtual(request, env) ?? await getMember();
        if (!quem) return response({ error: 'Entre na sua conta para deixar seu depoimento.' }, 401);
        if (request.method === 'DELETE') {
          if (typeof data.id !== 'string' || !/^[\w-]{8,40}$/.test(data.id)) return response({ error: 'Depoimento inválido.' }, 400);
          const alvo = await db.prepare('SELECT autor_id FROM depoimentos WHERE id = ?').bind(data.id).first();
          if (!alvo) return response({});
          if (alvo.autor_id !== quem.id && !isAdmin(env, quem)) return response({ error: 'Você só pode apagar o seu depoimento.' }, 403);
          await db.prepare('DELETE FROM depoimentos WHERE id = ?').bind(data.id).run();
          return response({});
        }
        const dep = depoimento(data);
        if (typeof dep === 'string') return response({ error: dep }, 400);
        const dia = Date.now() - 86400000;
        const { n } = await db.prepare('SELECT COUNT(*) AS n FROM depoimentos WHERE autor_id = ? AND criado > ?').bind(quem.id, dia).first();
        if (n >= 3) return response({ error: 'Você já enviou 3 depoimentos hoje. Volte amanhã.' }, 429);
        const id = crypto.randomUUID(), criado = Date.now(), nome = nomeCurto(quem.name);
        await db.prepare('INSERT INTO depoimentos (id, autor_id, nome, texto, show, nota, criado) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(id, quem.id, nome, dep.texto, dep.show, dep.nota, criado).run();
        return response({ item: { id, nome, ...dep, criado, meu: true } }, 201);
      }
      if (route === 'POST /subscription' || route === 'DELETE /subscription') {
        const member = await getMember();
        if (!member) return response({ error: 'Entre na sua conta.' }, 401);
        const endpoint = pushEndpoint(data.endpoint);
        if (!endpoint) return response({ error: 'Os avisos não são compatíveis com este navegador.' }, 400);
        if (request.method === 'DELETE') {
          await db.prepare('DELETE FROM subscriptions WHERE endpoint = ? AND member_id = ?').bind(endpoint, member.id).run();
        } else {
          if (!/^[\w-]{87}$/.test(data.keys?.p256dh || '') || !/^[\w-]{22}$/.test(data.keys?.auth || '')) return response({ error: 'Inscrição inválida.' }, 400);
          const subscription = JSON.stringify({ endpoint, keys: { p256dh: data.keys.p256dh, auth: data.keys.auth }, expirationTime: null });
          await db.prepare('INSERT INTO subscriptions VALUES (?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET member_id = excluded.member_id, subscription = excluded.subscription')
            .bind(endpoint, member.id, subscription).run();
        }
        return response({});
      }
      return response({ error: 'Ação não encontrada.' }, 404);
    } catch {
      return response({ error: 'Clube temporariamente indisponível. Tente novamente.' }, 503);
    }
  },
  async scheduled(_event, env, context) {
    context.waitUntil(sendAlerts(env));
  }
};

// Contas do site SAS com e-mail e senha (mesmo padrão das contas do Coelho Motorsport).
// Senha: PBKDF2-SHA256 (100 mil iterações) sobre HMAC com o segredo SAS_PASSWORD_PEPPER.
// Sessão: cookie __Host-sas-conta, HttpOnly, Secure, SameSite=Strict. Origem conferida no worker.

const COOKIE = '__Host-sas-conta';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const ITERATIONS = 100_000;
const MINUTE = 60_000;
export const TERMS_VERSION = '2026-12-14';
const STATES = new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
const utf8 = new TextEncoder();
const INVALID_LOGIN = 'E-mail ou senha incorretos.';

class ContaError extends Error { constructor(status, message) { super(message); this.status = status; } }

const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const tokenHash = async token => hex(await crypto.subtle.digest('SHA-256', utf8.encode(token)));

export const contasDisponiveis = env => Boolean(env.MEMBERS && typeof env.SAS_PASSWORD_PEPPER === 'string' && env.SAS_PASSWORD_PEPPER.length >= 32);

async function keyedHash(value, env) {
  const key = await crypto.subtle.importKey('raw', utf8.encode(env.SAS_PASSWORD_PEPPER), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, utf8.encode(value));
}
async function derive(password, salt, env) {
  const material = await keyedHash('password:v1:' + password, env);
  const key = await crypto.subtle.importKey('raw', material, 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: ITERATIONS,
    salt: Uint8Array.from(salt.match(/../g), b => parseInt(b, 16)) }, key, 256));
}
async function hashPassword(password, env) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return 'v1:' + salt + ':' + await derive(password, salt, env);
}
async function passwordMatches(password, stored, env) {
  const m = /^v1:([a-f0-9]{32}):([a-f0-9]{64})$/.exec(stored ?? '');
  const expected = m?.[2] ?? '0'.repeat(64);
  const actual = await derive(password, m?.[1] ?? '0'.repeat(32), env);
  let diff = 0;
  for (let i = 0; i < 64; i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return Boolean(m && diff === 0);
}

const cookieHeader = token => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${token ? SESSION_SECONDS : 0}`;
async function sessionHash(request) {
  const raw = (request.headers.get('Cookie') ?? '').split(';').map(c => c.trim()).find(c => c.startsWith(COOKIE + '='));
  const token = raw?.slice(COOKIE.length + 1);
  return /^[a-f0-9]{64}$/.test(token ?? '') ? tokenHash(token) : null;
}

async function rateAllowed(env, bucket, identity, max, windowMs) {
  const now = Date.now();
  const id = hex(await keyedHash('rate:v1:' + bucket + ':' + identity, env));
  const rec = await env.MEMBERS.prepare(`
    INSERT INTO conta_limites (bucket_id, hits, expires_at) VALUES (?, 1, ?)
    ON CONFLICT(bucket_id) DO UPDATE SET
      hits = CASE WHEN expires_at <= ? THEN 1 ELSE min(hits + 1, ?) END,
      expires_at = CASE WHEN expires_at <= ? THEN ? ELSE expires_at END
    RETURNING hits`).bind(id, now + windowMs, now, max + 1, now, now + windowMs).first();
  if (rec.hits === 1) await env.MEMBERS.prepare('DELETE FROM conta_limites WHERE expires_at <= ?').bind(now).run();
  return rec.hits <= max;
}
async function limit(c, group, { minutes, ip, subject, subjectMax }) {
  const addr = c.request.headers.get('CF-Connecting-IP') ?? 'local';
  const w = minutes * MINUTE, msg = 'Você fez várias tentativas. Aguarde alguns minutos.';
  if (!await rateAllowed(c.env, group + ':ip', addr, ip, w)) throw new ContaError(429, msg);
  if (subject && !await rateAllowed(c.env, group + ':subject', subject, subjectMax, w)) throw new ContaError(429, msg);
}

const str = v => (typeof v === 'string' ? v.normalize('NFC').trim() : '');
function readEmail(v) {
  const email = str(v).toLowerCase();
  if (email.length > 254 || !/^[^\s@,;<>]{1,64}@(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(email)) throw new ContaError(400, 'Informe um e-mail válido.');
  return email;
}
function readName(v) {
  const name = str(v).replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80) throw new ContaError(400, 'Informe seu nome (de 2 a 80 letras).');
  return name;
}
function readPhone(v) {
  let d = str(v).replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('55')) d = d.slice(2);
  if (!/^[1-9]{2}9?\d{8}$/.test(d)) throw new ContaError(400, 'Informe o celular com DDD, por exemplo (12) 99109-4862.');
  return d;
}
function readPassword(v, min = 10) {
  if (typeof v !== 'string' || v.length < min || v.length > 128) throw new ContaError(400, min > 1 ? 'Use uma senha de 10 a 128 caracteres.' : INVALID_LOGIN);
  return v;
}
function readAddress(src) {
  if (src === null) return null;
  if (!src || typeof src !== 'object') throw new ContaError(400, 'Informe um endereço válido.');
  const t = (k, max) => str(src[k]).slice(0, max + 1);
  const a = { cep: t('cep', 9).replace(/\D/g, ''), street: t('street', 120), number: t('number', 20), complement: t('complement', 80),
    neighborhood: t('neighborhood', 90), city: t('city', 80), state: t('state', 2).toUpperCase() };
  if (!/^\d{8}$/.test(a.cep) || !a.street || a.street.length > 120 || !a.number || a.number.length > 20 || a.complement.length > 80 ||
      !a.neighborhood || a.neighborhood.length > 90 || !a.city || a.city.length > 80 || !STATES.has(a.state)) {
    throw new ContaError(400, 'Confira CEP, rua, número, bairro, cidade e estado.');
  }
  return a;
}

const view = u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone,
  address: u.address_json ? JSON.parse(u.address_json) : null, marketing: u.marketing === 1, createdAt: u.created_at });
const COLS = 'u.id, u.email, u.name, u.phone, u.address_json, u.marketing, u.created_at';

export async function contaAtual(request, env) {
  if (!contasDisponiveis(env)) return null;
  const h = await sessionHash(request);
  if (!h) return null;
  return env.MEMBERS.prepare(`SELECT ${COLS} FROM conta_sessoes s JOIN contas u ON u.id = s.conta_id WHERE s.token_hash = ? AND s.expires_at > ?`)
    .bind(h, Date.now()).first();
}
async function requireUser(c) {
  const u = await contaAtual(c.request, c.env);
  if (!u) throw new ContaError(401, 'Entre na sua conta para continuar.');
  return u;
}
const byEmail = (c, email) => c.env.MEMBERS.prepare('SELECT * FROM contas WHERE email = ?').bind(email).first();
const byId = (c, id) => c.env.MEMBERS.prepare('SELECT * FROM contas WHERE id = ?').bind(id).first();

async function newSession(c, userId, passwordHash) {
  const db = c.env.MEMBERS, token = randomToken(), now = Date.now(), prior = await sessionHash(c.request);
  const [created] = await db.batch([
    db.prepare('INSERT INTO conta_sessoes (token_hash, conta_id, expires_at) SELECT ?, id, ? FROM contas WHERE id = ? AND password_hash = ?')
      .bind(await tokenHash(token), now + SESSION_SECONDS * 1000, userId, passwordHash),
    db.prepare('DELETE FROM conta_sessoes WHERE expires_at <= ? OR token_hash = ?').bind(now, prior)
  ]);
  return created.meta.changes === 1 ? token : null;
}
async function checkPassword(c, user, password, group) {
  await limit(c, group, { minutes: 30, ip: 20, subject: user.id, subjectMax: 6 });
  const full = await byId(c, user.id);
  if (!await passwordMatches(readPassword(password, 1), full?.password_hash, c.env)) throw new ContaError(401, 'A senha atual está incorreta.');
  return full;
}

const consent = (db, id, kind, ok, now) => db.prepare('INSERT INTO conta_consentimentos (conta_id, kind, version, accepted, at) VALUES (?, ?, ?, ?, ?)')
  .bind(id, kind, TERMS_VERSION, ok ? 1 : 0, now);

const A = {
  async register(c, b) {
    const name = readName(b.name), email = readEmail(b.email), phone = readPhone(b.phone), password = readPassword(b.password);
    if (b.terms !== true) throw new ContaError(400, 'Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.');
    if (b.age !== true) throw new ContaError(400, 'Confirme que você tem 18 anos ou mais.');
    await limit(c, 'register', { minutes: 60, ip: 8, subject: email, subjectMax: 3 });
    if (await byEmail(c, email)) throw new ContaError(409, 'Já existe uma conta com este e-mail. Entre com sua senha.');
    const db = c.env.MEMBERS, now = Date.now(), id = crypto.randomUUID(), hash = await hashPassword(password, c.env), mk = b.marketing === true;
    const ins = await db.prepare(`INSERT INTO contas (id, email, name, phone, password_hash, marketing, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`).bind(id, email, name, phone, hash, mk ? 1 : 0, now, now).run();
    if (ins.meta.changes !== 1) throw new ContaError(409, 'Já existe uma conta com este e-mail. Entre com sua senha.');
    await db.batch([consent(db, id, 'termos-e-privacidade', true, now), consent(db, id, 'maior-de-18', true, now), consent(db, id, 'novidades', mk, now)]);
    const token = await newSession(c, id, hash);
    return [{ ok: true, user: view(await byId(c, id)) }, 201, token ?? ''];
  },
  async login(c, b) {
    const email = readEmail(b.email), password = readPassword(b.password, 1);
    await limit(c, 'login', { minutes: 15, ip: 30, subject: email, subjectMax: 10 });
    const u = await byEmail(c, email);
    if (!await passwordMatches(password, u?.password_hash, c.env)) throw new ContaError(401, INVALID_LOGIN);
    const token = await newSession(c, u.id, u.password_hash);
    if (!token) throw new ContaError(401, INVALID_LOGIN);
    return [{ ok: true, user: view(u) }, 200, token];
  },
  async logout(c) {
    const h = await sessionHash(c.request);
    if (h) await c.env.MEMBERS.prepare('DELETE FROM conta_sessoes WHERE token_hash = ?').bind(h).run();
    return [{ ok: true, user: null }, 200, ''];
  },
  async profile(c, b) {
    const u = await requireUser(c);
    const name = Object.hasOwn(b, 'name') ? readName(b.name) : null;
    const phone = Object.hasOwn(b, 'phone') ? readPhone(b.phone) : null;
    const setAddr = Object.hasOwn(b, 'address'), address = setAddr ? readAddress(b.address) : null;
    const setMk = typeof b.marketing === 'boolean';
    const db = c.env.MEMBERS, now = Date.now();
    const stmts = [db.prepare(`UPDATE contas SET name = COALESCE(?, name), phone = COALESCE(?, phone),
      address_json = CASE WHEN ? THEN ? ELSE address_json END, marketing = CASE WHEN ? THEN ? ELSE marketing END, updated_at = ? WHERE id = ?`)
      .bind(name, phone, Number(setAddr), address ? JSON.stringify(address) : null, Number(setMk), b.marketing ? 1 : 0, now, u.id)];
    if (setMk && (u.marketing === 1) !== b.marketing) stmts.push(consent(db, u.id, 'novidades', b.marketing, now));
    await db.batch(stmts);
    return [{ ok: true, user: view(await byId(c, u.id)) }];
  },
  async 'change-email'(c, b) {
    const u = await requireUser(c), email = readEmail(b.email);
    await checkPassword(c, u, b.currentPassword, 'change-email');
    if (email !== u.email) {
      try { await c.env.MEMBERS.prepare('UPDATE contas SET email = ?, updated_at = ? WHERE id = ?').bind(email, Date.now(), u.id).run(); }
      catch (e) { if (String(e).includes('UNIQUE')) throw new ContaError(409, 'Este e-mail já está em uso em outra conta.'); throw e; }
    }
    return [{ ok: true, user: view(await byId(c, u.id)) }];
  },
  async 'change-password'(c, b) {
    const u = await requireUser(c), full = await checkPassword(c, u, b.currentPassword, 'change-password');
    const hash = await hashPassword(readPassword(b.newPassword), c.env), db = c.env.MEMBERS, token = randomToken(), now = Date.now();
    const [changed] = await db.batch([
      db.prepare('UPDATE contas SET password_hash = ?, updated_at = ? WHERE id = ? AND password_hash = ?').bind(hash, now, u.id, full.password_hash),
      db.prepare('DELETE FROM conta_sessoes WHERE conta_id = ? AND EXISTS (SELECT 1 FROM contas WHERE id = ? AND password_hash = ?)').bind(u.id, u.id, hash),
      db.prepare('INSERT INTO conta_sessoes (token_hash, conta_id, expires_at) SELECT ?, id, ? FROM contas WHERE id = ? AND password_hash = ?')
        .bind(await tokenHash(token), now + SESSION_SECONDS * 1000, u.id, hash)
    ]);
    if (changed.meta.changes !== 1) throw new ContaError(409, 'A senha já foi alterada. Entre novamente.');
    return [{ ok: true, user: view(u) }, 200, token];
  },
  async 'reset-password'(c, b) {
    const token = typeof b.token === 'string' && /^[a-f0-9]{64}$/.test(b.token) ? b.token : null;
    await limit(c, 'reset-password', { minutes: 15, ip: 20, subject: token ?? 'x', subjectMax: 5 });
    if (!token) throw new ContaError(400, 'Link de redefinição inválido. Peça um novo à equipe.');
    const db = c.env.MEMBERS, now = Date.now(), th = await tokenHash(token);
    const r = await db.prepare('SELECT conta_id FROM conta_redefinicoes WHERE token_hash = ? AND expires_at > ?').bind(th, now).first();
    if (!r) throw new ContaError(410, 'Este link expirou ou já foi usado. Peça um novo à equipe.');
    const hash = await hashPassword(readPassword(b.newPassword), c.env), sess = randomToken();
    const [used] = await db.batch([
      db.prepare('DELETE FROM conta_redefinicoes WHERE token_hash = ?').bind(th),
      db.prepare('UPDATE contas SET password_hash = ?, updated_at = ? WHERE id = ?').bind(hash, now, r.conta_id),
      db.prepare('DELETE FROM conta_sessoes WHERE conta_id = ?').bind(r.conta_id),
      db.prepare('DELETE FROM conta_redefinicoes WHERE conta_id = ? OR expires_at <= ?').bind(r.conta_id, now),
      db.prepare('INSERT INTO conta_sessoes (token_hash, conta_id, expires_at) VALUES (?, ?, ?)').bind(await tokenHash(sess), r.conta_id, now + SESSION_SECONDS * 1000)
    ]);
    if (used.meta.changes !== 1) throw new ContaError(410, 'Este link expirou ou já foi usado. Peça um novo à equipe.');
    return [{ ok: true, user: view(await byId(c, r.conta_id)) }, 200, sess];
  },
  async export(c) {
    const u = await requireUser(c);
    await limit(c, 'export', { minutes: 60, ip: 20, subject: u.id, subjectMax: 10 });
    const { results } = await c.env.MEMBERS.prepare('SELECT kind, version, accepted, at FROM conta_consentimentos WHERE conta_id = ? ORDER BY at').bind(u.id).all();
    return [{ ok: true, data: { geradoEm: new Date().toISOString(), controlador: 'SAS · Sátira, Aztral e Sintonize · Caraguatatuba (SP)', conta: view(u),
      consentimentos: results.map(r => ({ tipo: r.kind, versao: r.version, aceito: r.accepted === 1, em: new Date(r.at).toISOString() })) } }];
  },
  async 'delete-account'(c, b) {
    const u = await requireUser(c);
    await checkPassword(c, u, b.currentPassword, 'delete');
    if (b.confirm !== 'EXCLUIR') throw new ContaError(400, 'Digite EXCLUIR para confirmar.');
    const db = c.env.MEMBERS;
    await db.batch([db.prepare('DELETE FROM conta_sessoes WHERE conta_id = ?').bind(u.id), db.prepare('DELETE FROM conta_consentimentos WHERE conta_id = ?').bind(u.id),
      db.prepare('DELETE FROM depoimentos WHERE autor_id = ?').bind(u.id), db.prepare('DELETE FROM conta_redefinicoes WHERE conta_id = ?').bind(u.id),
      db.prepare('DELETE FROM contas WHERE id = ?').bind(u.id)]);
    return [{ ok: true, user: null }, 200, ''];
  }
};

/** Atende GET/POST /conta. `responder(data, status, cookie)` é o helper de resposta do worker (já com CORS). */
export async function rotaConta(request, env, responder, data) {
  const ok = contasDisponiveis(env);
  try {
    if (request.method === 'GET') {
      const u = ok ? await contaAtual(request, env) : null;
      return responder({ available: ok, terms: TERMS_VERSION, user: u ? view(u) : null });
    }
    if (!ok) return responder({ ok: false, error: 'As contas ainda não estão disponíveis.' }, 503);
    if (!data || !Object.hasOwn(A, data.action)) return responder({ ok: false, error: 'Ação inválida.' }, 400);
    const [body, status = 200, token] = await A[data.action]({ request, env }, data);
    return responder(body, status, token === undefined ? undefined : cookieHeader(token));
  } catch (e) {
    if (e instanceof ContaError) return responder({ ok: false, error: e.message }, e.status);
    console.error('sas conta', e);
    return responder({ ok: false, error: 'O serviço de contas está temporariamente indisponível.' }, 503);
  }
}

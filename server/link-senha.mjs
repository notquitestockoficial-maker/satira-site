// Gera um link de redefinição de senha (uso único, 1 hora) para a conta com o e-mail informado.
// Uso, na pasta do repositório: node server/link-senha.mjs email@exemplo.com
// Só o hash do token vai para o banco; o link aparece uma vez no terminal para ser enviado à pessoa.
import { randomBytes, createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
const email = (process.argv[2] || '').trim().toLowerCase();
if (!/^[^\s@']+@[^\s@']+\.[^\s@']+$/.test(email)) { console.error('Informe um e-mail válido.'); process.exit(1); }
const token = randomBytes(32).toString('hex');
const hash = createHash('sha256').update(token).digest('hex');
const exp = Date.now() + 60 * 60 * 1000;
const file = 'server/.link-senha.tmp.sql';
writeFileSync(file, `INSERT INTO conta_redefinicoes (token_hash, conta_id, expires_at) SELECT '${hash}', id, ${exp} FROM contas WHERE email = '${email}';\nSELECT changes() AS criadas;`);
let out;
try { out = execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wrangler', 'd1', 'execute', 'satira-clube', '--remote', '--file', file, '--yes', '--json'], { encoding: 'utf8', shell: process.platform === 'win32' }); }
finally { unlinkSync(file); }
const criadas = JSON.parse(out.slice(out.indexOf('['))).flatMap(r => r.results || []).find(r => 'criadas' in r)?.criadas;
if (criadas !== 1) { console.error('Nenhuma conta encontrada com esse e-mail.'); process.exit(2); }
console.log('Link (vale 1 hora, uso único):');
console.log('https://aztral.com.br/?redefinir=' + token);

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Download, Eye, EyeOff, KeyRound, LogIn, LogOut, MapPin, Music2, Trash2, UserPlus, UserRound, X } from 'lucide-react';
import { AnimatedIcon } from './AnimatedIcon';

/* Conta do site SAS: e-mail e senha, no mesmo padrão da conta do Coelho Motorsport.
   A sessão fica num cookie HttpOnly do domínio api-satira; nenhum dado da conta fica guardado no navegador. */

const API = 'https://api.aztral.com.br/conta';

export interface Endereco { cep: string; street: string; number: string; complement: string; neighborhood: string; city: string; state: string }
export interface Usuario { id: string; name: string; email: string; phone: string; address: Endereco | null; marketing: boolean; createdAt: number }
type Tela = 'entrar' | 'criar' | 'conta' | 'senha' | 'endereco' | 'excluir' | 'redefinir';
let tokenRedefinir = '';

let estado: { carregado: boolean; disponivel: boolean; usuario: Usuario | null } = { carregado: false, disponivel: true, usuario: null };
const ouvintes = new Set<() => void>();
const definir = (parcial: Partial<typeof estado>) => { estado = { ...estado, ...parcial }; ouvintes.forEach(f => f()); };
const assinar = (f: () => void) => { ouvintes.add(f); return () => ouvintes.delete(f); };
export const useConta = () => useSyncExternalStore(assinar, () => estado);

let carregando: Promise<void> | null = null;
export function carregarConta() {
  carregando ??= fetch(API, { credentials: 'include' })
    .then(r => r.json())
    .then(d => definir({ carregado: true, disponivel: d.available !== false, usuario: d.user ?? null }))
    .catch(() => definir({ carregado: true }))
    .finally(() => { carregando = null; });
  return carregando;
}

async function acao(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string; user?: Usuario | null; data?: unknown }> {
  try {
    const r = await fetch(API, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && 'user' in d) definir({ usuario: d.user ?? null });
    return { ok: r.ok && d.ok !== false, error: d.error, user: d.user, data: d.data };
  } catch {
    return { ok: false, error: 'Sem conexão. Confira a internet e tente de novo.' };
  }
}

export const abrirConta = (tela: Tela) => window.dispatchEvent(new CustomEvent('sas-conta', { detail: tela }));
const primeiroNome = (n: string) => n.split(' ')[0].slice(0, 14);
const formatarCelular = (d: string) => d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d;

/* ---------- Botão de conta no topo ---------- */

export function ContaMenu({ onBook, compacto = false }: { onBook: () => void; compacto?: boolean }) {
  const { usuario } = useConta();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => { void carregarConta(); }, []);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAberto(false); caixa.current?.querySelector('button')?.focus(); } };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    caixa.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);

  const ir = (f: () => void) => () => { setAberto(false); f(); };
  const setas = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const itens = [...(caixa.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = itens.indexOf(document.activeElement as HTMLElement);
    itens[(i + (e.key === 'ArrowDown' ? 1 : -1) + itens.length) % itens.length]?.focus();
  };
  const item = (icone: ReactNode, texto: string, f: () => void, destaque = false) => (
    <button type="button" role="menuitem" onClick={ir(f)}
      className={`flex w-full min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors focus-visible:outline-none ${destaque ? 'bg-[#f2a24c] font-semibold text-[#17100a] hover:bg-[#ffcd83] focus-visible:bg-[#ffcd83]' : 'text-[#f7efe5] hover:bg-white/8 focus-visible:bg-white/10'}`}>
      {icone}<span>{texto}</span>
    </button>
  );
  const i = 'h-4 w-4 shrink-0';

  return (
    <div ref={caixa} className="relative shrink-0">
      <button type="button" aria-haspopup="menu" aria-expanded={aberto} aria-controls={menuId} onClick={() => setAberto(v => !v)}
        className={`sas-anim-btn group inline-flex items-center gap-2 rounded-full bg-[#f2a24c] font-semibold text-[#17100a] transition-all duration-150 hover:bg-[#ffcd83] hover:-translate-y-px whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcd83] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${compacto ? 'h-9 px-3.5 text-xs' : 'h-10 px-5 text-sm'}`}>
        <AnimatedIcon name="conta" className={compacto ? 'h-5 w-5 -ml-0.5' : 'h-6 w-6 -ml-1'} />
        <span>{usuario ? primeiroNome(usuario.name) : 'Conta'}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {aberto && (
        <div id={menuId} role="menu" aria-label="Conta" onKeyDown={setas}
          className="absolute right-0 top-[calc(100%+8px)] z-[60] w-64 rounded-2xl border border-white/10 bg-[#141014]/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl">
          {usuario ? (
            <>
              <p className="px-3 pb-2 pt-1 text-xs text-[#e0d1c9]/70 truncate">Conectado como {usuario.email}</p>
              {item(<UserRound className={i} aria-hidden="true" />, 'Minha conta', () => abrirConta('conta'))}
              {item(<KeyRound className={i} aria-hidden="true" />, 'Mudar senha', () => abrirConta('senha'))}
              {item(<MapPin className={i} aria-hidden="true" />, 'Endereço', () => abrirConta('endereco'))}
              <div className="my-1.5 h-px bg-white/10" />
              {item(<Music2 className={i} aria-hidden="true" />, 'Contratar show', onBook, true)}
              {item(<LogOut className={i} aria-hidden="true" />, 'Sair', () => { void acao({ action: 'logout' }); })}
            </>
          ) : (
            <>
              {item(<LogIn className={i} aria-hidden="true" />, 'Entrar', () => abrirConta('entrar'))}
              {item(<UserPlus className={i} aria-hidden="true" />, 'Criar conta', () => abrirConta('criar'))}
              <div className="my-1.5 h-px bg-white/10" />
              {item(<Music2 className={i} aria-hidden="true" />, 'Contratar show', onBook, true)}
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Janela da conta ---------- */

const campo = 'w-full min-h-12 rounded-xl border border-[#3a2e36] bg-[#1a1418] px-3.5 text-base text-[#f7efe5] placeholder:text-[#e0d1c9]/40 focus:border-[#f2a24c] focus:outline-none focus:ring-2 focus:ring-[#f2a24c]/30';
const botao = 'sas-anim-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f2a24c] px-6 text-sm font-semibold text-[#17100a] transition-colors hover:bg-[#ffcd83] disabled:opacity-60 cursor-pointer';
const link = 'text-[#ffcd83] underline underline-offset-2 hover:text-white';

function Campo({ label, dica, ...p }: { label: string; dica?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <label htmlFor={id} className="block space-y-1.5">
      <span className="text-sm font-medium text-[#f7efe5]">{label}</span>
      <input id={id} className={campo} {...p} />
      {dica && <span className="block text-xs text-[#e0d1c9]/70">{dica}</span>}
    </label>
  );
}

function Senha({ label, nova = false, ...p }: { label: string; nova?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [ver, setVer] = useState(false);
  const id = useId();
  return (
    <label htmlFor={id} className="block space-y-1.5">
      <span className="text-sm font-medium text-[#f7efe5]">{label}</span>
      <span className="relative block">
        <input id={id} type={ver ? 'text' : 'password'} className={campo + ' pr-12'} autoComplete={nova ? 'new-password' : 'current-password'}
          minLength={nova ? 10 : 1} maxLength={128} required {...p} />
        <button type="button" onClick={() => setVer(v => !v)} aria-label={ver ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={ver}
          className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-[#e0d1c9] hover:text-white">
          {ver ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </span>
      {nova && <span className="block text-xs text-[#e0d1c9]/70">Mínimo de 10 caracteres. Uma frase curta é mais forte e fácil de lembrar.</span>}
    </label>
  );
}

const lerForm = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

export function ContaDialog() {
  const { usuario, disponivel } = useConta();
  const [tela, setTela] = useState<Tela | null>(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const painel = useRef<HTMLDivElement>(null);
  const voltarFoco = useRef<HTMLElement | null>(null);
  const tituloId = useId();

  useEffect(() => {
    const abrir = (e: Event) => {
      voltarFoco.current = document.activeElement as HTMLElement;
      setErro(''); setAviso('');
      setTela((e as CustomEvent<Tela>).detail);
      void carregarConta();
    };
    window.addEventListener('sas-conta', abrir);
    const q = new URLSearchParams(location.search), t = q.get('redefinir') ?? '';
    if (/^[a-f0-9]{64}$/.test(t)) {
      tokenRedefinir = t; q.delete('redefinir');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      setTela('redefinir');
    }
    return () => window.removeEventListener('sas-conta', abrir);
  }, []);

  // Telas de conta exigem login; se a sessão acabou, cai em Entrar.
  const visivel: Tela | null = tela && !usuario && ['conta', 'senha', 'endereco', 'excluir'].includes(tela) ? 'entrar' : tela;

  useEffect(() => {
    if (!visivel) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => painel.current?.querySelector<HTMLElement>('input, button[data-foco]')?.focus());
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
      if (e.key !== 'Tab' || !painel.current) return;
      const f = [...painel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea')];
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1)!.focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = overflow; document.removeEventListener('keydown', tecla); };
  }, [visivel]);

  const fechar = () => { setTela(null); voltarFoco.current?.focus?.(); };
  const ir = (t: Tela) => { setErro(''); setAviso(''); setTela(t); };

  const enviar = (montar: (d: Record<string, string>, form: HTMLFormElement) => Record<string, unknown> | string, depois?: (r: Awaited<ReturnType<typeof acao>>, form: HTMLFormElement) => void) =>
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.currentTarget;
      const corpo = montar(lerForm(e), form);
      if (typeof corpo === 'string') { setErro(corpo); return; }
      setErro(''); setAviso(''); setEnviando(true);
      const r = await acao(corpo);
      setEnviando(false);
      if (!r.ok) { setErro(r.error || 'Não foi possível concluir. Tente de novo.'); return; }
      depois?.(r, form);
    };

  if (!visivel) return null;

  const titulos: Record<Tela, string> = { entrar: 'Entrar', criar: 'Criar conta', conta: 'Minha conta', senha: 'Mudar senha', endereco: 'Endereço', excluir: 'Excluir conta', redefinir: 'Criar nova senha' };

  let corpo: ReactNode;
  if (!disponivel) {
    corpo = <p className="text-sm text-[#e0d1c9]">As contas estão sendo ativadas. Volte em alguns minutos.</p>;
  } else if (visivel === 'entrar') {
    corpo = (
      <form className="space-y-4" onSubmit={enviar(d => ({ action: 'login', email: d.email, password: d.password }), () => fechar())}>
        <Campo label="E-mail" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} />
        <Senha label="Senha" name="password" />
        <button className={botao} disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <p className="text-sm text-[#e0d1c9]">Ainda não tem conta? <button type="button" className={link} onClick={() => ir('criar')}>Criar conta</button></p>
        <p className="text-xs text-[#e0d1c9]/70">Esqueceu a senha? Fale com a equipe no WhatsApp para recuperar o acesso com segurança.</p>
      </form>
    );
  } else if (visivel === 'criar') {
    corpo = (
      <form className="space-y-4" onSubmit={enviar(d => d.password !== d.confirm ? 'As duas senhas não são iguais.' : ({
        action: 'register', name: d.name, email: d.email, phone: d.phone, password: d.password,
        terms: d.terms === 'on', age: d.age === 'on', marketing: d.marketing === 'on'
      }), () => ir('conta'))}>
        <Campo label="Nome" name="name" autoComplete="name" required minLength={2} maxLength={80} />
        <Campo label="E-mail" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} />
        <Campo label="Celular com WhatsApp" name="phone" type="tel" autoComplete="tel-national" inputMode="tel" required placeholder="(12) 99999-9999" />
        <Senha label="Senha" name="password" nova />
        <Senha label="Repita a senha" name="confirm" nova />
        <fieldset className="space-y-3 rounded-xl border border-white/10 p-3.5">
          <legend className="px-1 text-xs text-[#e0d1c9]/80">Consentimento</legend>
          <label className="flex items-start gap-3 text-sm text-[#f7efe5]"><input type="checkbox" name="terms" required className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2a24c]" />
            <span>Li e aceito os <a className={link} href="#termos-de-uso" target="_self">Termos de Uso</a> e a <a className={link} href="#politica-de-privacidade">Política de Privacidade</a>.</span></label>
          <label className="flex items-start gap-3 text-sm text-[#f7efe5]"><input type="checkbox" name="age" required className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2a24c]" />
            <span>Tenho 18 anos ou mais.</span></label>
          <label className="flex items-start gap-3 text-sm text-[#e0d1c9]"><input type="checkbox" name="marketing" className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2a24c]" />
            <span>Quero receber novidades de shows e lançamentos (opcional, dá para desligar quando quiser).</span></label>
        </fieldset>
        <button className={botao} disabled={enviando}>{enviando ? 'Criando…' : 'Criar conta'}</button>
        <p className="text-sm text-[#e0d1c9]">Já tem conta? <button type="button" className={link} onClick={() => ir('entrar')}>Entrar</button></p>
      </form>
    );
  } else if (visivel === 'conta' && usuario) {
    corpo = (
      <div className="space-y-6">
        <form className="space-y-4" onSubmit={enviar(d => ({ action: 'profile', name: d.name, phone: d.phone, marketing: d.marketing === 'on' }), () => setAviso('Dados salvos.'))}>
          <Campo label="Nome" name="name" autoComplete="name" defaultValue={usuario.name} required minLength={2} maxLength={80} />
          <Campo label="Celular com WhatsApp" name="phone" type="tel" autoComplete="tel-national" inputMode="tel" defaultValue={formatarCelular(usuario.phone)} required />
          <label className="flex items-start gap-3 text-sm text-[#e0d1c9]"><input type="checkbox" name="marketing" defaultChecked={usuario.marketing} className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2a24c]" />
            <span>Receber novidades de shows e lançamentos.</span></label>
          <button className={botao} disabled={enviando}>Salvar dados</button>
        </form>
        <form className="space-y-4 border-t border-white/10 pt-5" onSubmit={enviar(d => ({ action: 'change-email', email: d.email, currentPassword: d.currentPassword }), (_r, f) => { f.reset(); setAviso('E-mail alterado.'); })}>
          <h3 className="text-sm font-semibold text-[#f7efe5]">E-mail</h3>
          <Campo label="Novo e-mail" name="email" type="email" autoComplete="email" inputMode="email" defaultValue={usuario.email} required maxLength={254} />
          <Senha label="Senha atual (para confirmar)" name="currentPassword" />
          <button className={botao} disabled={enviando}>Alterar e-mail</button>
        </form>
        <div className="space-y-3 border-t border-white/10 pt-5">
          <h3 className="text-sm font-semibold text-[#f7efe5]">Seus dados</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm text-[#f7efe5] hover:bg-white/8" onClick={() => ir('senha')}>
              <KeyRound className="h-4 w-4" aria-hidden="true" />Mudar senha</button>
            <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm text-[#f7efe5] hover:bg-white/8" onClick={() => ir('endereco')}>
              <MapPin className="h-4 w-4" aria-hidden="true" />Endereço</button>
            <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-sm text-[#f7efe5] hover:bg-white/8"
              onClick={async () => {
                setEnviando(true); const r = await acao({ action: 'export' }); setEnviando(false);
                if (!r.ok) { setErro(r.error || 'Não foi possível baixar.'); return; }
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' }));
                a.download = 'meus-dados-sas.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
              }}><Download className="h-4 w-4" aria-hidden="true" />Baixar meus dados</button>
            <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-red-400/30 px-4 text-sm text-red-200 hover:bg-red-500/10" onClick={() => ir('excluir')}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />Excluir conta</button>
          </div>
          <p className="text-xs text-[#e0d1c9]/70">Conta criada em {new Date(usuario.createdAt).toLocaleDateString('pt-BR')}. Veja a <a className={link} href="#politica-de-privacidade">Política de Privacidade</a>.</p>
        </div>
      </div>
    );
  } else if (visivel === 'redefinir') {
    corpo = (
      <form className="space-y-4" onSubmit={enviar(d => d.newPassword !== d.confirm ? 'As duas senhas não são iguais.' : ({ action: 'reset-password', token: tokenRedefinir, newPassword: d.newPassword }),
        () => { tokenRedefinir = ''; setTela('conta'); setAviso('Senha criada. Você já está conectado.'); })}>
        <p className="text-sm text-[#e0d1c9]">Escolha uma senha nova para a sua conta. Este link vale uma vez só.</p>
        <Senha label="Nova senha" name="newPassword" nova />
        <Senha label="Repita a nova senha" name="confirm" nova />
        <button className={botao} disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar nova senha'}</button>
      </form>
    );
  } else if (visivel === 'senha') {
    corpo = (
      <form className="space-y-4" onSubmit={enviar(d => d.newPassword !== d.confirm ? 'As duas senhas novas não são iguais.' : ({ action: 'change-password', currentPassword: d.currentPassword, newPassword: d.newPassword }),
        (_r, f) => { f.reset(); setAviso('Senha alterada. Outros aparelhos conectados foram desconectados.'); })}>
        <Senha label="Senha atual" name="currentPassword" />
        <Senha label="Nova senha" name="newPassword" nova />
        <Senha label="Repita a nova senha" name="confirm" nova />
        <button className={botao} disabled={enviando}>Mudar senha</button>
      </form>
    );
  } else if (visivel === 'endereco' && usuario) {
    corpo = <FormEndereco inicial={usuario.address} enviando={enviando} onSubmit={enviar(d => ({ action: 'profile', address: {
      cep: d.cep, street: d.street, number: d.number, complement: d.complement, neighborhood: d.neighborhood, city: d.city, state: d.state } }), () => setAviso('Endereço salvo.'))}
      onRemover={async () => { setEnviando(true); const r = await acao({ action: 'profile', address: null }); setEnviando(false); if (r.ok) setAviso('Endereço removido.'); else setErro(r.error || ''); }} />;
  } else if (visivel === 'excluir') {
    corpo = (
      <form className="space-y-4" onSubmit={enviar(d => ({ action: 'delete-account', currentPassword: d.currentPassword, confirm: d.confirm.trim().toUpperCase() }), () => { setTela(null); })}>
        <p className="text-sm text-[#e0d1c9]">Isso apaga sua conta, endereço, sessões e registros de consentimento, e não tem como desfazer. Se quiser guardar uma cópia, baixe seus dados antes.</p>
        <Senha label="Senha atual" name="currentPassword" />
        <Campo label='Digite EXCLUIR para confirmar' name="confirm" autoComplete="off" required pattern="[Ee][Xx][Cc][Ll][Uu][Ii][Rr]" />
        <button className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-red-500 px-6 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-60" disabled={enviando}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />Excluir minha conta</button>
        <button type="button" className={link + ' text-sm'} onClick={() => ir('conta')}>Voltar para Minha conta</button>
      </form>
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-[210] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={fechar} aria-hidden="true" />
      <div ref={painel} role="dialog" aria-modal="true" aria-labelledby={tituloId}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl border border-white/10 bg-[#141014] shadow-2xl sm:rounded-3xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 id={tituloId} className="text-lg font-semibold text-[#f7efe5]">{titulos[visivel]}</h2>
          <button type="button" data-foco onClick={fechar} aria-label="Fechar" className="grid h-11 w-11 place-items-center rounded-full text-[#e0d1c9] hover:bg-white/8 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" /></button>
        </header>
        <div className="overflow-y-auto overscroll-contain px-5 py-5">
          {erro && <p role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{erro}</p>}
          {aviso && <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-100">
            <AnimatedIcon name="ok" className="h-6 w-6 shrink-0" autoplay />{aviso}</p>}
          {corpo}
        </div>
      </div>
    </div>,
    document.body
  );
}

const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

function FormEndereco({ inicial, enviando, onSubmit, onRemover }: { inicial: Endereco | null; enviando: boolean; onSubmit: (e: FormEvent<HTMLFormElement>) => void; onRemover: () => void }) {
  const [a, setA] = useState<Endereco>(inicial ?? { cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: 'SP' });
  const [buscando, setBuscando] = useState(false);
  const muda = (k: keyof Endereco) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setA(v => ({ ...v, [k]: e.target.value }));
  const buscarCep = async () => {
    const cep = a.cep.replace(/\D/g, '');
    if (cep.length !== 8) return;
    setBuscando(true);
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(6000) });
      const d = await r.json();
      if (!d.erro) setA(v => ({ ...v, street: v.street || d.logradouro || '', neighborhood: v.neighborhood || d.bairro || '', city: d.localidade || v.city, state: d.uf || v.state }));
    } catch { /* preenchimento manual */ }
    setBuscando(false);
  };
  const cepFmt = a.cep.replace(/\D/g, '').replace(/^(\d{5})(\d{1,3})$/, '$1-$2');
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Campo label="CEP" name="cep" inputMode="numeric" autoComplete="postal-code" required value={cepFmt} maxLength={9}
        onChange={e => setA(v => ({ ...v, cep: e.target.value.replace(/\D/g, '').slice(0, 8) }))} onBlur={buscarCep}
        dica={buscando ? 'Buscando endereço…' : 'Ao sair do campo, completamos rua, bairro e cidade.'} />
      <Campo label="Rua" name="street" autoComplete="address-line1" required maxLength={120} value={a.street} onChange={muda('street')} />
      <div className="grid grid-cols-[7rem_1fr] gap-3">
        <Campo label="Número" name="number" required maxLength={20} value={a.number} onChange={muda('number')} />
        <Campo label="Complemento" name="complement" autoComplete="address-line2" maxLength={80} value={a.complement} onChange={muda('complement')} />
      </div>
      <Campo label="Bairro" name="neighborhood" required maxLength={90} value={a.neighborhood} onChange={muda('neighborhood')} />
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Campo label="Cidade" name="city" autoComplete="address-level2" required maxLength={80} value={a.city} onChange={muda('city')} />
        <label className="block space-y-1.5"><span className="text-sm font-medium text-[#f7efe5]">UF</span>
          <select name="state" className={campo} value={a.state} onChange={muda('state')} autoComplete="address-level1">{UFS.map(u => <option key={u}>{u}</option>)}</select></label>
      </div>
      <button className={botao} disabled={enviando}>Salvar endereço</button>
      {inicial && <button type="button" className={link + ' text-sm'} onClick={onRemover}>Remover endereço</button>}
    </form>
  );
}

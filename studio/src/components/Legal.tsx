import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';

/* Termos, Privacidade e Cookies do site SAS, aviso de cookies e consentimento para conteúdo de terceiros (YouTube).
   As páginas abrem pelos endereços #termos-de-uso, #politica-de-privacidade e #politica-de-cookies. */

export const VERSAO_LEGAL = '2026-12-14';
const DATA_LEGAL = '14 de dezembro de 2026';
const WHATS = 'https://wa.me/5512991094862';
const WHATS_TXT = '(12) 99109-4862';
const CHAVE = 'sas-consentimento';

/* ---------- Consentimento (guardado só neste navegador) ---------- */

type Escolha = { versao: string; externos: boolean } | null;
const lerEscolha = (): Escolha => { try { const v = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return v?.versao === VERSAO_LEGAL ? v : null; } catch { return null; } };
let escolha: Escolha = typeof window === 'undefined' ? null : lerEscolha();
const ouvintes = new Set<() => void>();
export function salvarEscolha(externos: boolean) {
  escolha = { versao: VERSAO_LEGAL, externos };
  try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch { /* sem armazenamento: vale até fechar a aba */ }
  ouvintes.forEach(f => f());
}
export const useEscolha = () => useSyncExternalStore(f => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => escolha);

const linkCls = 'text-[#ffcd83] underline underline-offset-2 hover:text-white';

export function AvisoCookies() {
  const atual = useEscolha();
  if (atual) return null;
  return (
    <section role="region" aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-[190] mx-auto max-w-xl rounded-2xl border border-white/12 bg-[#141014]/97 p-4 text-sm text-[#e0d1c9] shadow-2xl shadow-black/60 backdrop-blur-xl sm:bottom-5"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      <p className="mb-3 leading-relaxed">
        Usamos só o necessário: um cookie para manter você conectado e a lembrança desta escolha. Nada de propaganda ou rastreamento.
        Vídeos do YouTube só carregam se você permitir, porque o YouTube grava cookies próprios. <a className={linkCls} href="#politica-de-cookies">Saiba mais</a>
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => salvarEscolha(true)}
          className="min-h-11 rounded-full bg-[#f2a24c] px-5 text-sm font-semibold text-[#17100a] hover:bg-[#ffcd83]">Permitir vídeos do YouTube</button>
        <button type="button" onClick={() => salvarEscolha(false)}
          className="min-h-11 rounded-full border border-white/20 px-5 text-sm font-semibold text-[#f7efe5] hover:bg-white/8">Só o necessário</button>
      </div>
    </section>
  );
}

/** Vídeo do YouTube que só carrega depois da permissão (no modo sem cookies do YouTube). */
export function VideoYoutube({ id, title }: { id: string; title: string }) {
  const atual = useEscolha();
  const [agora, setAgora] = useState(false);
  if (atual?.externos || agora) {
    return <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}${agora ? '?autoplay=1' : ''}`} title={title}
      loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
  }
  return (
    <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,#2a1d24,#0b090b)] p-5 text-center">
      <div className="max-w-sm space-y-3">
        <button type="button" onClick={() => setAgora(true)} aria-label={`Assistir: ${title}`}
          className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#f2a24c] text-[#17100a] shadow-lg shadow-black/50 transition-transform hover:scale-105">
          <Play className="ml-1 h-7 w-7" aria-hidden="true" /></button>
        <p className="text-sm font-semibold text-[#f7efe5]">{title}</p>
        <p className="text-xs text-[#e0d1c9]/75">Ao tocar, o vídeo carrega do YouTube, que pode gravar cookies próprios. <a className={linkCls} href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Abrir no YouTube</a></p>
      </div>
    </div>
  );
}

/* ---------- Páginas legais ---------- */

const PAGINAS = { 'termos-de-uso': 'Termos de Uso', 'politica-de-privacidade': 'Política de Privacidade', 'politica-de-cookies': 'Política de Cookies' } as const;
type Pagina = keyof typeof PAGINAS;
const paginaDoHash = (): Pagina | null => { const h = decodeURIComponent(location.hash.slice(1)); return h in PAGINAS ? h as Pagina : null; };

const H = ({ children }: { children: ReactNode }) => <h3 className="mt-6 text-base font-semibold text-[#f7efe5]">{children}</h3>;
const Contato = () => <a className={linkCls} href={WHATS} target="_blank" rel="noreferrer">WhatsApp {WHATS_TXT}</a>;
const L = ({ to, children }: { to: Pagina; children: ReactNode }) => <a className={linkCls} href={'#' + to}>{children}</a>;

function Termos() {
  return <>
    <p>Estes Termos valem para o site aztral.notquitestock.com.br, das bandas Sátira, Aztral e Sintonize (juntas, “SAS”), em Caraguatatuba (SP). Ao criar uma conta, você concorda com eles.</p>
    <H>1. O que o site oferece</H>
    <p>Informações sobre as bandas, agenda de shows, pedidos de orçamento enviados pelo WhatsApp, prévias de vestuário, o Clube do Apoiador e uma conta pessoal para guardar seus dados de contato e endereço.</p>
    <H>2. Sua conta</H>
    <ul className="list-disc space-y-1 pl-5">
      <li>É preciso ter 18 anos ou mais e informar dados verdadeiros.</li>
      <li>A senha é pessoal. Não compartilhe e use uma que você não usa em outros sites.</li>
      <li>Você pode mudar seus dados, baixar uma cópia deles e excluir a conta a qualquer momento em Minha conta.</li>
      <li>Podemos suspender contas usadas para fraude, abuso ou tentativa de invadir o site.</li>
    </ul>
    <H>3. Orçamentos e shows</H>
    <p>O pedido de orçamento consulta disponibilidade e cachê e não reserva a data. A contratação só vale com confirmação da banda e contrato de prestação de serviços artísticos, com as regras de pagamento, duração, cancelamento e estrutura técnica.</p>
    <H>4. Vestuário</H>
    <p>As peças mostradas são prévias da coleção. Preço, tamanhos, prazo e entrega são combinados pelo WhatsApp antes de qualquer pagamento.</p>
    <H>5. Conteúdo</H>
    <p>Nomes, logos, fotos, vídeos e músicas pertencem às bandas e aos seus autores. Você pode compartilhar os links do site, mas não pode copiar o material para uso comercial sem autorização.</p>
    <H>6. Disponibilidade</H>
    <p>Trabalhamos para manter o site no ar e seguro, mas ele pode ficar fora do ar para manutenção. A agenda pode mudar; confirme datas pelos perfis oficiais.</p>
    <H>7. Mudanças e contato</H>
    <p>Se estes Termos mudarem, a nova versão aparece aqui com a data, e mudanças importantes serão avisadas no site. Dúvidas: <Contato />. Vale a lei brasileira e o foro da comarca de Caraguatatuba (SP), sem prejuízo dos seus direitos como consumidor.</p>
  </>;
}

function Privacidade() {
  return <>
    <p>Esta Política explica quais dados pessoais o site da SAS coleta, por que, com quem compartilha e como você exerce seus direitos, de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).</p>
    <H>1. Quem cuida dos seus dados</H>
    <p>A controladora é a SAS (Sátira, Aztral e Sintonize), em Caraguatatuba (SP). Para qualquer assunto de privacidade, inclusive falar com o responsável pelo tratamento, use o <Contato />.</p>
    <H>2. Quais dados coletamos</H>
    <ul className="list-disc space-y-1 pl-5">
      <li><strong>Conta do site:</strong> nome, e-mail, celular com WhatsApp e, se você cadastrar, endereço. A senha é guardada protegida (transformada de forma irreversível com PBKDF2 e uma chave secreta); ninguém da equipe consegue vê-la.</li>
      <li><strong>Consentimentos:</strong> o registro do aceite destes documentos, da confirmação de idade e da sua escolha sobre novidades, com data e versão.</li>
      <li><strong>Clube do Apoiador:</strong> nome, um código embaralhado do CPF ou CNPJ (o número em si não fica guardado) e a chave de acesso (passkey) criada no seu aparelho. Se você ativar avisos, o endereço técnico de notificação do navegador.</li>
      <li><strong>Segurança:</strong> para barrar tentativas de invasão contamos tentativas de login por IP e por e-mail, guardando só um código embaralhado que se apaga sozinho em até 1 hora.</li>
      <li><strong>Orçamento:</strong> o formulário de contratação monta a mensagem no seu aparelho; nada fica guardado no site. Você decide enviar pelo WhatsApp.</li>
    </ul>
    <H>3. Para que usamos e com qual base legal</H>
    <ul className="list-disc space-y-1 pl-5">
      <li>Criar e manter sua conta e o Clube: execução de contrato (art. 7º, V).</li>
      <li>Proteger contas e o site contra fraude e abuso: legítimo interesse (art. 7º, IX).</li>
      <li>Enviar novidades de shows e lançamentos: seu consentimento (art. 7º, I), que você liga e desliga em Minha conta.</li>
    </ul>
    <p className="mt-2">Não vendemos seus dados e não usamos seus dados para publicidade de terceiros.</p>
    <H>4. Com quem compartilhamos</H>
    <ul className="list-disc space-y-1 pl-5">
      <li><strong>Cloudflare:</strong> hospeda o site e o banco de dados. Pode processar dados fora do Brasil, com as garantias do art. 33 da LGPD.</li>
      <li><strong>ViaCEP:</strong> ao digitar o CEP, seu aparelho consulta esse serviço público para completar o endereço.</li>
      <li><strong>Google Fonts:</strong> as fontes do site vêm do Google, que recebe o endereço IP ao carregá-las.</li>
      <li><strong>YouTube:</strong> só se você permitir os vídeos.</li>
      <li>Autoridades, quando a lei ou ordem judicial exigir.</li>
    </ul>
    <H>5. Por quanto tempo guardamos</H>
    <p>Enquanto a conta existir. Ao excluir a conta, apagamos na hora conta, endereço, sessões e consentimentos. Sessões expiram em 30 dias e registros de tentativas em até 1 hora.</p>
    <H>6. Seus direitos</H>
    <p>Você pode confirmar o tratamento, acessar, corrigir, levar seus dados (Baixar meus dados), pedir exclusão (Excluir conta), revogar consentimento e reclamar na ANPD. O que não estiver em Minha conta, peça pelo <Contato />; respondemos em até 15 dias.</p>
    <H>7. Segurança</H>
    <p>Conexão sempre criptografada (HTTPS com HSTS), senha com hash forte, cookie de sessão protegido contra scripts e outros sites, limite de tentativas de login e política de segurança de conteúdo no navegador. Se acontecer um incidente que traga risco a você, avisaremos e comunicaremos a ANPD.</p>
    <H>8. Crianças e adolescentes</H>
    <p>A conta é só para maiores de 18 anos.</p>
    <H>9. Mudanças</H>
    <p>Atualizações aparecem aqui com nova data. Veja também os <L to="termos-de-uso">Termos de Uso</L> e a <L to="politica-de-cookies">Política de Cookies</L>.</p>
  </>;
}

function Cookies() {
  const atual = useEscolha();
  const linhas: [string, string, string, string][] = [
    ['__Host-sas-conta', 'Cookie necessário', 'Mantém você conectado na conta do site. Não pode ser lido por scripts e só trafega em conexão segura.', 'Até 30 dias ou até sair'],
    ['__Host-satira', 'Cookie necessário', 'Mantém você conectado no Clube do Apoiador.', 'Até 14 dias ou até sair'],
    ['sas-consentimento', 'Armazenamento local', 'Lembra sua escolha neste aviso.', 'Até você limpar o navegador'],
    ['sas-avisos-vistos', 'Armazenamento local', 'Lembra quais avisos de show você já viu no Clube.', 'Até você limpar o navegador'],
  ];
  return <>
    <p>Cookies e armazenamento local são pequenos dados que o site guarda no seu navegador. Usamos só o necessário para o site funcionar. Não usamos cookies de propaganda, de análise de audiência nem pixels de redes sociais.</p>
    <H>O que guardamos</H>
    <div className="mt-2 space-y-2">
      {linhas.map(([n, t, p, d]) => (
        <div key={n} className="rounded-xl border border-white/10 p-3">
          <p className="font-mono text-xs text-[#ffcd83]">{n}</p>
          <p className="text-xs text-[#e0d1c9]/70">{t} · {d}</p>
          <p className="mt-1">{p}</p>
        </div>
      ))}
    </div>
    <H>Conteúdo de terceiros</H>
    <p>Vídeos do YouTube só carregam se você permitir, e mesmo assim no modo de privacidade reforçada do YouTube. Instagram, WhatsApp e Google Maps só abrem quando você toca nos links; a partir daí valem as políticas desses serviços.</p>
    <H>Sua escolha</H>
    <p>Agora: {atual ? (atual.externos ? 'vídeos do YouTube permitidos.' : 'só o necessário.') : 'você ainda não escolheu.'}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      <button type="button" onClick={() => salvarEscolha(true)} className="min-h-11 rounded-full border border-white/20 px-4 text-sm text-[#f7efe5] hover:bg-white/8">Permitir vídeos do YouTube</button>
      <button type="button" onClick={() => salvarEscolha(false)} className="min-h-11 rounded-full border border-white/20 px-4 text-sm text-[#f7efe5] hover:bg-white/8">Só o necessário</button>
    </div>
    <H>Como controlar</H>
    <p>Você pode apagar ou bloquear cookies nas configurações do navegador. Sem o cookie de sessão, não é possível entrar na conta. Dúvidas: <Contato />.</p>
  </>;
}

export function PaginasLegais() {
  const [pagina, setPagina] = useState<Pagina | null>(() => (typeof location === 'undefined' ? null : paginaDoHash()));
  const painel = useRef<HTMLDivElement>(null);
  const tituloId = useId();

  useEffect(() => {
    const ler = () => setPagina(paginaDoHash());
    window.addEventListener('hashchange', ler);
    return () => window.removeEventListener('hashchange', ler);
  }, []);
  useEffect(() => {
    if (!pagina) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    painel.current?.querySelector<HTMLElement>('button')?.focus();
    painel.current?.querySelector('.legal-corpo')?.scrollTo(0, 0);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); fechar(); } };
    window.addEventListener('keydown', esc, true);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', esc, true); };
  }, [pagina]);

  const fechar = () => { history.replaceState(null, '', location.pathname + location.search); setPagina(null); };
  if (!pagina) return null;

  return createPortal(
    <div className="fixed inset-0 z-[220] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={fechar} aria-hidden="true" />
      <div ref={painel} role="dialog" aria-modal="true" aria-labelledby={tituloId}
        className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col rounded-t-3xl border border-white/10 bg-[#141014] shadow-2xl sm:rounded-3xl">
        <header className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 id={tituloId} className="text-lg font-semibold text-[#f7efe5]">{PAGINAS[pagina]}</h2>
            <p className="text-xs text-[#e0d1c9]/70">Versão de {DATA_LEGAL}</p>
          </div>
          <button type="button" onClick={fechar} aria-label="Fechar" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#e0d1c9] hover:bg-white/8 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" /></button>
        </header>
        <div className="legal-corpo overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-relaxed text-[#e0d1c9]" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
          {pagina === 'termos-de-uso' ? <Termos /> : pagina === 'politica-de-privacidade' ? <Privacidade /> : <Cookies />}
          <nav aria-label="Documentos legais" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-xs">
            {(Object.keys(PAGINAS) as Pagina[]).map(p => <a key={p} href={'#' + p} aria-current={p === pagina ? 'page' : undefined} className={p === pagina ? 'text-[#f7efe5]' : linkCls}>{PAGINAS[p]}</a>)}
          </nav>
        </div>
      </div>
    </div>,
    document.body
  );
}

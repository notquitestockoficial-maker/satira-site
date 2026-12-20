import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { MessageSquareQuote, Star, Trash2 } from 'lucide-react';
import { CLUBE_API } from './AgendaEditor';
import { abrirConta, useConta } from './ContaSas';

/* "Conte sua experiência no show da Aztral": depoimentos do público.
   Qualquer pessoa vê; para escrever é preciso entrar na conta do site.
   O autor apaga o próprio depoimento e a equipe da banda (editores da agenda) apaga qualquer um. */

interface Depoimento { id: string; nome: string; texto: string; show: string; nota: number | null; criado: number; meu: boolean }

const quando = (t: number) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

export function DepoimentosSection() {
  const { usuario } = useConta();
  const [itens, setItens] = useState<Depoimento[]>([]);
  const [admin, setAdmin] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [texto, setTexto] = useState('');
  const [show, setShow] = useState('');
  const [nota, setNota] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);

  const carregar = useCallback(() => {
    fetch(CLUBE_API + '/depoimentos', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j) { setItens(j.items || []); setAdmin(!!j.admin); } })
      .catch(() => {})
      .finally(() => setCarregado(true));
  }, []);
  useEffect(() => { carregar(); }, [carregar, usuario?.id]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (texto.trim().length < 10) { setMsg({ tipo: 'erro', texto: 'Escreva pelo menos 10 caracteres.' }); return; }
    setEnviando(true);
    try {
      const r = await fetch(CLUBE_API + '/depoimentos', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto, show, nota }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Não foi possível enviar.');
      setItens((v) => [j.item, ...v]); setTexto(''); setShow(''); setNota(null);
      setMsg({ tipo: 'ok', texto: 'Valeu! Seu depoimento já está no ar.' });
    } catch (err) {
      setMsg({ tipo: 'erro', texto: (err as Error).message });
    }
    setEnviando(false);
  };

  const apagar = async (d: Depoimento) => {
    if (!window.confirm(d.meu ? 'Apagar o seu depoimento?' : `Apagar o depoimento de ${d.nome}? Não dá para desfazer.`)) return;
    const r = await fetch(CLUBE_API + '/depoimentos', { method: 'DELETE', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: d.id }) });
    if (r.ok) setItens((v) => v.filter((x) => x.id !== d.id));
    else setMsg({ tipo: 'erro', texto: (await r.json().catch(() => ({}))).error || 'Não foi possível apagar.' });
  };

  return (
    <section id="depoimentos" className="py-16 md:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs uppercase tracking-[0.22em] text-amber-400/90">Depoimentos</p>
        <h2 className="mt-2 text-3xl font-bold text-[#f7efe5] sm:text-4xl">Conte sua experiência no show da Aztral</h2>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">Foi num show? Conta pra gente como foi: a música que marcou, o clima, o momento que você não esquece.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-[22px] glass-panel p-5 sm:p-6">
            {usuario ? (
              <form onSubmit={enviar} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-[#f7efe5]">Qual show? <span className="text-zinc-500">(opcional)</span></span>
                  <input value={show} onChange={(e) => setShow(e.target.value)} maxLength={80} placeholder="Ex.: Caraguá em Movimento, 19/12"
                    className="w-full min-h-12 rounded-xl border border-white/10 bg-black/30 px-3.5 text-base text-[#f7efe5] placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none" />
                </label>
                <fieldset>
                  <legend className="text-sm font-medium text-[#f7efe5]">Sua nota <span className="text-zinc-500">(opcional)</span></legend>
                  <div className="mt-1.5 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setNota(nota === n ? null : n)} aria-pressed={nota !== null && n <= nota} aria-label={`${n} de 5`}
                        className="grid h-11 w-11 place-items-center rounded-lg hover:bg-white/5">
                        <Star className={`h-6 w-6 ${nota !== null && n <= nota ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'}`} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-[#f7efe5]">Seu depoimento</span>
                  <textarea value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 600))} required minLength={10} maxLength={600} rows={5}
                    placeholder="Como foi o show pra você?"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-3 text-base text-[#f7efe5] placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none" />
                  <span className="block text-right text-xs text-zinc-500">{texto.length}/600</span>
                </label>
                {msg && <p role={msg.tipo === 'erro' ? 'alert' : 'status'} className={`text-sm ${msg.tipo === 'erro' ? 'text-red-300' : 'text-emerald-300'}`}>{msg.texto}</p>}
                <button disabled={enviando} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-6 text-sm font-bold text-zinc-950 hover:bg-amber-300 disabled:opacity-60">
                  <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />{enviando ? 'Enviando…' : 'Publicar depoimento'}
                </button>
                <p className="text-xs text-zinc-500">Aparece com seu primeiro nome e a inicial do sobrenome. Sem links. A equipe da banda pode remover depoimentos ofensivos.</p>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-zinc-300">Para deixar seu depoimento, entre na sua conta do site. Leva menos de um minuto para criar.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => abrirConta('entrar')} className="min-h-11 rounded-full bg-amber-400 px-5 text-sm font-bold text-zinc-950 hover:bg-amber-300">Entrar</button>
                  <button type="button" onClick={() => abrirConta('criar')} className="min-h-11 rounded-full border border-white/15 px-5 text-sm font-semibold text-[#f7efe5] hover:bg-white/5">Criar conta</button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:max-h-[560px] lg:overflow-y-auto lg:pr-1">
            {carregado && itens.length === 0 && (
              <p className="rounded-[22px] border border-dashed border-white/10 p-6 text-sm text-zinc-400">Ainda não tem depoimentos. Seja o primeiro a contar como foi!</p>
            )}
            {itens.map((d) => (
              <article key={d.id} className="rounded-[18px] glass-panel p-4 sm:p-5">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#f7efe5]">{d.nome}</p>
                    <p className="text-xs text-zinc-500">{quando(d.criado)}{d.show ? ' · ' + d.show : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {d.nota && <span className="flex" aria-label={`Nota ${d.nota} de 5`}>{Array.from({ length: d.nota }, (_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />)}</span>}
                    {(d.meu || admin) && (
                      <button type="button" onClick={() => apagar(d)} aria-label={`Apagar depoimento de ${d.nome}`}
                        className="grid h-10 w-10 place-items-center rounded-full text-zinc-500 hover:bg-red-500/10 hover:text-red-300">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </header>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-300">{d.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

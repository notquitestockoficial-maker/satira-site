import { useState } from 'react';
import type { AgendaShow } from '../data/bands';

export const CLUBE_API = 'https://api-satira.notquitestock.com.br';
const BANDS = ['Aztral', 'Sátira', 'Sintonize'];

interface AgendaEditorProps {
  shows: AgendaShow[];
  onChange: () => void;
}

const vazio = { id: '', date: '', time: '', band: 'Aztral', title: '', place: '', address: '', link: '' };

/** Editor da agenda. Só aparece para membros do Clube marcados como administradores no servidor. */
export function AgendaEditor({ shows, onChange }: AgendaEditorProps) {
  const [form, setForm] = useState(vazio);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const editaveis = shows.filter((s) => s.id);

  const enviar = async (method: 'POST' | 'DELETE', body: object) => {
    setEnviando(true);
    setMsg(null);
    try {
      const r = await fetch(CLUBE_API + '/agenda', {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Não deu certo. Tente de novo.');
      onChange();
      return true;
    } catch (e) {
      setMsg({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Sem conexão.' });
      return false;
    } finally {
      setEnviando(false);
    }
  };

  const salvar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.date || !form.title.trim() || !form.place.trim()) {
      setMsg({ tipo: 'erro', texto: 'Preencha data, nome do show e local.' });
      return;
    }
    const editando = !!form.id;
    if (await enviar('POST', form)) {
      setMsg({ tipo: 'ok', texto: editando ? 'Show atualizado na agenda.' : 'Show publicado na agenda. Local e banda ficaram preenchidos pra agilizar o próximo.' });
      // Ao publicar um show novo (não editar), mantém banda/local/endereço preenchidos — é comum
      // lançar vários shows seguidos na mesma banda/local, e assim só muda data, horário e nome.
      setForm(editando ? vazio : { ...vazio, band: form.band, place: form.place, address: form.address });
    }
  };

  /** Pré-preenche o formulário com os dados de um show já publicado, mas sem o id —
   * salvar cria um show novo (igual ao original, pronto pra só ajustar data/horário/nome). */
  const duplicar = (s: AgendaShow) => {
    setForm({ id: '', date: '', time: s.time || '', band: s.band, title: s.title, place: s.place, address: s.address || '', link: '' });
    setMsg(null);
    document.getElementById('agenda-editor')?.scrollIntoView({ behavior: 'smooth' });
  };

  const campo = 'w-full rounded-xl border border-[#3a2e36] bg-[#0d0b0e] px-3 py-3 text-base text-[#f7efe5] focus:border-[#f2a24c] focus:outline-none';

  return (
    <div id="agenda-editor" className="rounded-[22px] glass-panel p-5 sm:p-6 space-y-5">
      <div>
        <p className="text-xs font-medium tracking-[0.08em] uppercase text-amber-400">Área da banda</p>
        <h3 className="text-xl font-bold text-[#f7efe5]">{form.id ? 'Editar show' : 'Adicionar show na agenda'}</h3>
        <p className="text-sm text-[#b7aaa2]">O que você salvar aqui aparece na hora para todo mundo.</p>
      </div>
      <form onSubmit={salvar} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5]">Data
          <input type="date" required autoFocus className={campo} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5]">Horário
          <input type="time" className={campo} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5]">Banda
          <select className={campo} value={form.band} onChange={(e) => setForm({ ...form, band: e.target.value })}>
            {BANDS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5]">Nome do show
          <input required maxLength={80} placeholder="Caraguá em Movimento" className={campo} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5] sm:col-span-2">Local
          <input required maxLength={100} placeholder="Mirante do Camaroeiro · Caraguatatuba" className={campo} value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5] sm:col-span-2">Endereço (opcional)
          <input maxLength={160} placeholder="Rua, número · bairro · cidade" autoComplete="off" className={campo} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>
        <label className="grid gap-1 text-sm font-medium text-[#f7efe5] sm:col-span-2">Link do post (opcional)
          <input type="url" inputMode="url" placeholder="https://www.instagram.com/p/..." className={campo} value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
        </label>
        <p role="status" aria-live="polite" className={`sm:col-span-2 min-h-[1.25rem] text-sm ${msg?.tipo === 'erro' ? 'text-red-400' : 'text-emerald-400'}`}>{msg?.texto}</p>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button type="submit" disabled={enviando} className="min-h-[48px] rounded-full bg-amber-400 px-6 font-bold text-black disabled:opacity-50 cursor-pointer">
            {enviando ? 'Salvando…' : form.id ? 'Salvar alterações' : 'Publicar show'}
          </button>
          {form.id && (
            <button type="button" onClick={() => setForm(vazio)} className="min-h-[48px] rounded-full border border-[#3a2e36] px-6 text-[#f7efe5] cursor-pointer">Cancelar</button>
          )}
        </div>
      </form>
      {editaveis.length > 0 && (
        <div className="space-y-2 border-t border-[#3a2e36] pt-4">
          <p className="text-sm font-semibold text-[#f7efe5]">Shows publicados por aqui</p>
          <ul className="space-y-2">
            {editaveis.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#3a2e36] px-3 py-2">
                <span className="min-w-0 text-sm text-[#f7efe5]">
                  <b>{s.date.split('-').reverse().join('/')}</b>{s.time ? ` · ${s.time}` : ''} · {s.band} · {s.title}
                </span>
                <span className="flex gap-2">
                  <button type="button" className="min-h-[40px] rounded-full border border-[#3a2e36] px-4 text-sm text-[#f7efe5] cursor-pointer"
                    onClick={() => { setForm({ id: s.id || '', date: s.date, time: s.time || '', band: s.band, title: s.title, place: s.place, address: s.address || '', link: s.link || '' }); setMsg(null); document.getElementById('agenda-editor')?.scrollIntoView({ behavior: 'smooth' }); }}>
                    Editar
                  </button>
                  <button type="button" className="min-h-[40px] rounded-full border border-[#3a2e36] px-4 text-sm text-[#f7efe5] cursor-pointer"
                    onClick={() => duplicar(s)} title="Começa um show novo com os mesmos dados, só mudando a data">
                    Duplicar
                  </button>
                  <button type="button" className="min-h-[40px] rounded-full border border-red-500/60 px-4 text-sm text-red-300 cursor-pointer"
                    onClick={async () => { if (window.confirm(`Tirar "${s.title}" da agenda?`) && await enviar('DELETE', { id: s.id })) setMsg({ tipo: 'ok', texto: 'Show removido.' }); }}>
                    Remover
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

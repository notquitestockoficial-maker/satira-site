import { useConta } from './ContaSas';
import { Venues } from './SasViews';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventoCard } from './EventoCard';
import { AgendaEditor, CLUBE_API } from './AgendaEditor';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AGENDA_SHOWS,
  CIRCUIT_VENUES,
  type AgendaShow,
  type BandProfile,
} from '../data/bands';

interface IntegrantesSectionProps {
  activeBand: BandProfile;
  onSelectDateForBooking: (isoDate: string) => void;
}

const WEEKDAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

function getTodayIsoInSaoPaulo(): string {
  return new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date());
}

function formatShortBrDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function IntegrantesSection({ activeBand, onSelectDateForBooking }: IntegrantesSectionProps) {
  const todayIso = useMemo(() => getTodayIsoInSaoPaulo(), []);

  const [viewMonth, setViewMonth] = useState(() => {
    const [year, month] = todayIso.split('-').map(Number);
    return new Date(year, (month || 1) - 1, 1);
  });

  // Agenda: a lista fixa do site mais o que a banda publica pelo editor (API do Clube).
  const [apiShows, setApiShows] = useState<AgendaShow[]>([]);
  const [admin, setAdmin] = useState(false);
  const carregar = useCallback(() => {
    fetch(CLUBE_API + '/agenda', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && Array.isArray(j.shows)) setApiShows(j.shows); })
      .catch(() => { /* sem API: fica a agenda fixa */ });
  }, []);
  const { usuario } = useConta();
  useEffect(() => { carregar(); }, [carregar]);
  // Confere a permissão de novo sempre que alguém entra ou sai da conta (sem precisar recarregar a página).
  useEffect(() => {
    fetch(CLUBE_API + '/session', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setAdmin(!!j?.admin))
      .catch(() => setAdmin(false));
  }, [usuario?.id]);

  const shows = useMemo(() => {
    const chave = (x: AgendaShow) => `${x.date}|${x.title.toLowerCase()}`;
    const vistos = new Set(apiShows.map(chave));
    const todos = [...apiShows, ...AGENDA_SHOWS.filter((x) => !vistos.has(chave(x)))];
    // Uma sequência só, em ordem de data e horário. A lista rola sozinha até o próximo show.
    const ordem = [...todos].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    return { todos: ordem };
  }, [apiShows, todayIso]);

  const eventsByDate = useMemo(() => {
    const m = new Map<string, AgendaShow[]>();
    for (const show of shows.todos) m.set(show.date, [...(m.get(show.date) || []), show]);
    return m;
  }, [shows]);
  const [aberto, setAberto] = useState<AgendaShow[] | null>(null);
  const fecharCard = useCallback(() => setAberto(null), []);
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = lista.current;
    const alvo = box?.querySelector<HTMLElement>('[data-proximo="1"]');
    if (box && alvo) box.scrollTop = alvo.offsetTop - box.offsetTop - 6;
  }, [shows]);

  const calendarData = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthLabelRaw = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    }).format(viewMonth);
    const monthLabel = monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1);

    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNumber = i + 1;
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
      return {
        dayNumber,
        iso,
        event: eventsByDate.get(iso)?.[0] ?? null,
        isToday: iso === todayIso,
        isBookable: iso > todayIso && !eventsByDate.has(iso),
      };
    });

    return { monthLabel, firstWeekday, days };
  }, [eventsByDate, todayIso, viewMonth]);

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  return (
    <section id="integrantes" className="border-b border-[#3a2e36] bg-[#09090b] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-16">
        <div id="agenda" className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
                Agenda · Litoral Norte SP
              </p>
              <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
                Próximos shows e datas livres
              </h2>
              <p className="text-sm leading-relaxed text-[#b7aaa2]">
                Veja onde as bandas tocam nos próximos dias, o histórico da temporada e clique em uma data livre no calendário para solicitar {activeBand.name}.
              </p>
            </div>

            <div className="sas-agenda" ref={lista}>
              {shows.todos.map((show, idx) => (
                <button
                  type="button"
                  key={`${show.date}-${show.time || ''}-${show.title}`}
                  data-proximo={show.date >= todayIso && (idx === 0 || shows.todos[idx - 1].date < todayIso) ? '1' : undefined}
                  onClick={() => setAberto([show])}
                  className="sas-event w-full text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <time
                        dateTime={show.date}
                        className={`font-mono-tabular text-xs font-semibold ${activeBand.accentText}`}
                      >
                        {formatShortBrDate(show.date)}{show.time ? ` · ${show.time.replace(':', 'h').replace(/h00$/, 'h')}` : ''}
                      </time>
                      {show.date >= todayIso && (
                        <span className="shrink-0 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase text-black">Próximo</span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-semibold text-[#f7efe5] group-hover:text-white">{show.title}</p>
                    <p className="mt-0.5 truncate text-xs text-[#b7aaa2]">{show.band} · {show.place}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div id="calendario" className="lg:col-span-7">
            <div className="rounded-[22px] glass-panel p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3a2e36] pb-4">
                <div className="flex items-center gap-2.5">
                  <Calendar className={`h-4 w-4 ${activeBand.accentText}`} aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#b7aaa2]">Calendário de shows</p>
                    <h3 className="text-base font-bold text-[#f7efe5]" aria-live="polite">
                      {calendarData.monthLabel}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Mês anterior"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full glass-panel-strong text-[#f7efe5] hover:border-[#f2a24c]/50 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Próximo mês"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full glass-panel-strong text-[#f7efe5] hover:border-[#f2a24c]/50 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#b7aaa2] uppercase">
                {WEEKDAYS.map((day) => (
                  <span key={day} className="py-1">
                    {day}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: calendarData.firstWeekday }).map((_, idx) => (
                  <span key={`empty-${idx}`} aria-hidden="true" className="h-11 sm:h-12" />
                ))}

                {calendarData.days.map((day) => {
                  if (day.event) {
                    const evs = eventsByDate.get(day.iso) || [day.event];
                    const horario = (e: AgendaShow) => e.time ? e.time.replace(':', 'h').replace(/h00$/, 'h') : 'horário a confirmar';
                    const dica = evs.map((e) => `${horario(e)} · ${e.title}`).join(' | ');
                    return (
                      <button
                        type="button"
                        key={day.iso}
                        onClick={() => setAberto(evs)}
                        title={dica}
                        aria-label={`${formatShortBrDate(day.iso)}: ${evs.map((e) => `${e.title}, ${horario(e)}, ${e.place}`).join('; ')}. Ver detalhes`}
                        className={`group flex h-11 sm:h-12 flex-col items-center justify-center rounded-xl border ${activeBand.accentBorder} ${activeBand.accentSubtleBg} text-[#f7efe5] hover:brightness-110 transition-all cursor-pointer`}
                      >
                        <span className="font-mono-tabular text-xs font-bold leading-none">
                          {day.dayNumber}
                        </span>
                        <span className={`mt-1 text-[10px] font-semibold leading-none ${activeBand.accentText} group-hover:hidden`}>
                          {evs.length > 1 ? `${evs.length} shows` : 'Show'}
                        </span>
                        <span className={`mt-1 hidden text-[10px] font-semibold leading-none ${activeBand.accentText} group-hover:block`}>
                          {evs.length > 1 ? `${evs.length}×` : horario(evs[0])}
                        </span>
                      </button>
                    );
                  }

                  if (day.isBookable) {
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => onSelectDateForBooking(day.iso)}
                        aria-label={`Solicitar ${activeBand.name} em ${formatShortBrDate(day.iso)}`}
                        className="flex h-11 sm:h-12 items-center justify-center rounded-xl glass-panel-strong font-mono-tabular text-xs font-medium text-[#f7efe5] hover:border-[#f2a24c]/60 hover:bg-[#221a20] transition-colors cursor-pointer"
                      >
                        {day.dayNumber}
                      </button>
                    );
                  }

                  return (
                    <span
                      key={day.iso}
                      aria-current={day.isToday ? 'date' : undefined}
                      className={`flex h-11 sm:h-12 items-center justify-center rounded-xl font-mono-tabular text-xs ${
                        day.isToday
                          ? 'border border-[#f2a24c]/55 bg-[#221a20] font-bold text-[#ffcd83]'
                          : 'text-[#b7aaa2]/40'
                      }`}
                    >
                      {day.dayNumber}
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#3a2e36] pt-4 text-xs text-[#b7aaa2]">
                <span>
                  Datas futuras livres abrem o pedido de orçamento para <strong className="font-medium text-[#f7efe5]">{activeBand.name}</strong>.
                </span>
                <a
                  href="#contratar"
                  className={`font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${activeBand.accentText}`}
                >
                  Solicitar outra data ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        {aberto && <EventoCard shows={aberto} hojeIso={todayIso} onClose={fecharCard} />}

        {admin && <AgendaEditor shows={apiShows} onChange={carregar} />}
        {!admin && usuario && (
          <p className="mt-4 text-xs text-zinc-400">
            Conectado como {usuario.email}. Esta conta não está liberada para editar a agenda; fale com a equipe do site.
          </p>
        )}

        <div id="palcos" className="border-t border-[#3a2e36] pt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
                Circuito Litoral Norte SP
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#f7efe5]">
                Palcos e festivais por onde as bandas passaram
              </h3>
            </div>
            <p className="text-xs text-[#b7aaa2]">
              Caraguatatuba <span aria-hidden="true">·</span> São Sebastião <span aria-hidden="true">·</span> Maresias <span aria-hidden="true">·</span> Ubatuba
            </p>
          </div>

          <Venues items={CIRCUIT_VENUES} />
        </div>
      </div>
    </section>
  );
}

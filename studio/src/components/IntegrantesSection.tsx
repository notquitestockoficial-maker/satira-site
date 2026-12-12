import { useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AGENDA_SHOWS,
  CIRCUIT_VENUES,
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

  const eventsByDate = useMemo(
    () => new Map(AGENDA_SHOWS.map((show) => [show.date, show])),
    [],
  );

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
        event: eventsByDate.get(iso) ?? null,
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
                Histórico de 2026 e datas livres
              </h2>
              <p className="text-sm leading-relaxed text-[#b7aaa2]">
                Confira os shows realizados na temporada 2026 e clique em uma data disponível no calendário para solicitar {activeBand.name}.
              </p>
            </div>

            <div className="divide-y divide-[#3a2e36] border-y border-[#3a2e36] max-h-[380px] overflow-y-auto pr-1">
              {AGENDA_SHOWS.map((show) => (
                <a
                  key={`${show.date}-${show.title}`}
                  href={show.link}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 py-3 text-sm transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <time
                        dateTime={show.date}
                        className={`font-mono-tabular text-xs font-semibold ${activeBand.accentText}`}
                      >
                        {formatShortBrDate(show.date)}
                      </time>
                      <span className="truncate font-semibold text-[#f7efe5] group-hover:text-white">
                        {show.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#b7aaa2]">{show.place}</p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#b7aaa2] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f7efe5]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>

          <div id="calendario" className="lg:col-span-7">
            <div className="rounded-[22px] border border-[#3a2e36] bg-[#151318] p-5 sm:p-6 space-y-5">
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] bg-[#1d1820] text-[#f7efe5] hover:border-[#f2a24c]/50 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Próximo mês"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] bg-[#1d1820] text-[#f7efe5] hover:border-[#f2a24c]/50 transition-colors cursor-pointer"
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
                    return (
                      <a
                        key={day.iso}
                        href={day.event.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${formatShortBrDate(day.iso)} — ${day.event.title}, ${day.event.place}`}
                        className={`flex h-11 sm:h-12 flex-col items-center justify-center rounded-xl border ${activeBand.accentBorder} ${activeBand.accentSubtleBg} text-[#f7efe5] hover:brightness-110 transition-all`}
                      >
                        <span className="font-mono-tabular text-xs font-bold leading-none">
                          {day.dayNumber}
                        </span>
                        <span className={`mt-1 text-[10px] font-semibold leading-none ${activeBand.accentText}`}>
                          Show
                        </span>
                      </a>
                    );
                  }

                  if (day.isBookable) {
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => onSelectDateForBooking(day.iso)}
                        aria-label={`Solicitar ${activeBand.name} em ${formatShortBrDate(day.iso)}`}
                        className="flex h-11 sm:h-12 items-center justify-center rounded-xl border border-[#3a2e36] bg-[#1d1820] font-mono-tabular text-xs font-medium text-[#f7efe5] hover:border-[#f2a24c]/60 hover:bg-[#221a20] transition-colors cursor-pointer"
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

        <div id="palcos" className="border-t border-[#3a2e36] pt-12">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
                Circuito Litoral Norte SP
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#f7efe5]">
                Palcos e festivais com a mesma base musical
              </h3>
            </div>
            <p className="text-xs text-[#b7aaa2]">
              Caraguatatuba <span aria-hidden="true">·</span> São Sebastião <span aria-hidden="true">·</span> Maresias <span aria-hidden="true">·</span> Ubatuba
            </p>
          </div>

          <div className="mt-6 divide-y divide-[#3a2e36] border-y border-[#3a2e36]">
            {CIRCUIT_VENUES.map((item) => (
              <div
                key={item.venue}
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
              >
                <p className="font-semibold text-[#f7efe5] sm:col-span-4">{item.venue}</p>
                <p className="text-xs text-[#b7aaa2] sm:col-span-3">{item.city}</p>
                <p className="text-xs font-medium text-[#f7efe5]/85 sm:col-span-2">{item.bandLabel}</p>
                <p className="text-xs text-[#b7aaa2] sm:col-span-3 sm:text-right">{item.context}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

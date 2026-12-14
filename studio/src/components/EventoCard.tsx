import { AnimatedIcon } from './AnimatedIcon';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Clock, MapPin, Instagram, X } from 'lucide-react';
import type { AgendaShow } from '../data/bands';

const INSTAGRAM: Record<string, string> = {
  Aztral: 'https://www.instagram.com/aztraloficial/',
  'Sátira': 'https://www.instagram.com/oficialsatira/',
  Sintonize: 'https://www.instagram.com/sintonize.musica/',
};

function dataLonga(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const s = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d, 12)));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function rota(show: AgendaShow) {
  const q = show.address ? `${show.place.split(' · ')[0]}, ${show.address}` : show.place;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
}

interface EventoCardProps {
  shows: AgendaShow[];
  hojeIso: string;
  onClose: () => void;
}

/** Card do show: abre ao tocar num dia com show no calendário ou num item da agenda. */
export function EventoCard({ shows, hojeIso, onClose }: EventoCardProps) {
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', tecla);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = overflow; antes?.focus?.(); };
  }, [onClose]);

  if (!shows.length) return null;
  const dia = shows[0].date;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="evento-titulo"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-y-auto rounded-t-[26px] border border-[#3a2e36] bg-[#141016] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[26px] max-h-[88vh]"
      >
        <button
          ref={fechar}
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#3a2e36] text-[#f7efe5] hover:bg-[#221a20] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="flex items-center gap-2 pr-12 text-sm font-semibold text-amber-400">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          {dataLonga(dia)}
          {dia >= hojeIso && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase text-black">Próximo</span>}
        </p>
        <div className="mt-3 space-y-4">
          {shows.map((show, i) => (
            <article key={`${show.date}-${show.time || ''}-${show.title}`} className={i ? 'border-t border-[#3a2e36] pt-4' : ''}>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#b7aaa2]">{show.band}</p>
              <h3 id={i === 0 ? 'evento-titulo' : undefined} className="mt-1 text-2xl font-bold leading-tight text-[#f7efe5]">{show.title}</h3>
              <ul className="mt-3 space-y-2 text-[15px] text-[#e9dfd6]">
                {show.time && (
                  <li className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />{show.time.replace(':', 'h').replace(/h00$/, 'h')}</li>
                )}
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span><b className="font-semibold text-[#f7efe5]">{show.place}</b>{show.address && <><br /><span className="text-[#b7aaa2]">{show.address}</span></>}</span>
                </li>
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={rota(show)} target="_blank" rel="noreferrer"
                  className="sas-anim-btn inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-amber-400 px-4 text-sm font-bold text-black">
                  <AnimatedIcon name="mapa" className="h-7 w-7 -ml-1" />Como chegar
                </a>
                <a href={show.link || INSTAGRAM[show.band] || 'https://www.instagram.com/'} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#3a2e36] px-4 text-sm font-semibold text-[#f7efe5]">
                  <Instagram className="h-4 w-4" aria-hidden="true" />{show.link ? 'Ver o post' : 'Instagram'}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

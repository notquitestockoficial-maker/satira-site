import { useState } from 'react';
import { Check, Instagram, Music2 } from 'lucide-react';
import { BANDS, type BandId, type BandProfile } from '../data/bands';
import { BandWordmark } from './BandWordmark';

interface VertentesSectionProps {
  activeBand: BandProfile;
  onSelectBand: (id: BandId) => void;
  onBookBand: (id: BandId) => void;
}

export function VertentesSection({ activeBand, onSelectBand, onBookBand }: VertentesSectionProps) {
  const [viewMode, setViewMode] = useState<'focus' | 'compare'>('compare');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  return (
    <section id="vertentes" className="border-b border-[#3a2e36] bg-[#09090b] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
              Escolha o formato do show
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              Três bandas sob medida para cada palco
            </h2>
          </div>

          <div
            role="group"
            aria-label="Modo de visualização das vertentes"
            className="inline-flex items-center gap-1 self-start rounded-full glass-panel p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'compare'
                  ? 'bg-[#f2a24c] text-[#17100a]'
                  : 'text-[#b7aaa2] hover:text-[#f7efe5]'
              }`}
            >
              Ver as 3 bandas
            </button>
            <button
              type="button"
              onClick={() => setViewMode('focus')}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'focus'
                  ? 'bg-[#f2a24c] text-[#17100a]'
                  : 'text-[#b7aaa2] hover:text-[#f7efe5]'
              }`}
            >
              Detalhar vertente
            </button>
          </div>
        </div>

        {viewMode === 'compare' ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {BANDS.map((band) => {
              const isSelected = band.id === activeBand.id;
              return (
                <article
                  key={band.id}
                  className={`flex flex-col justify-between rounded-[22px] border backdrop-blur-xl backdrop-saturate-150 bg-[rgba(21,19,24,0.52)] transition-colors duration-150 ${
                    isSelected ? band.accentBorder : 'border-[#3a2e36] hover:border-[#f2a24c]/35'
                  }`}
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden rounded-t-[22px] border-b border-[#3a2e36] bg-[#1d1820]">
                      {!imageErrors[band.id] ? (
                        <img
                          src={band.stageImage}
                          alt={band.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() => setImageErrors((prev) => ({ ...prev, [band.id]: true }))}
                          className={`h-full w-full object-cover ${band.imagePosition ?? 'object-center'}`}
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
                          <Music2 className={`h-7 w-7 ${band.accentText}`} aria-hidden="true" />
                          <span className="text-sm font-semibold text-[#f7efe5]">{band.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="space-y-1">
                        <p className="text-xs text-[#b7aaa2]">
                          <span className={`font-mono-tabular font-semibold ${band.accentText}`}>{band.index}</span>{' '}
                          <span aria-hidden="true">·</span> {band.handle} <span aria-hidden="true">·</span> {band.durationRange}
                        </p>
                        <h3 className="pt-1">
                          <BandWordmark bandId={band.id} size="card" />
                        </h3>
                        <p className="text-xs font-medium text-[#f7efe5]/90">{band.genreLine}</p>
                        <p className="text-xs text-[#b7aaa2]">{band.formationLabel}</p>
                      </div>

                      <p className="text-sm leading-relaxed text-[#b7aaa2]">{band.summary}</p>

                      <dl className="space-y-3 border-t border-[#3a2e36] pt-4 text-xs">
                        <div>
                          <dt className="text-[#b7aaa2]/75">Indicado para</dt>
                          <dd className="mt-0.5 text-[#f7efe5]">{band.bestFor}</dd>
                        </div>
                        <div>
                          <dt className="text-[#b7aaa2]/75">Configuração sonora</dt>
                          <dd className="mt-0.5 text-[#f7efe5]">{band.soundSetup}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-t border-[#3a2e36] px-6 py-4">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBand(band.id);
                        onBookBand(band.id);
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                        isSelected
                          ? `${band.accentBg} ${band.accentBgHover}`
                          : 'bg-[#221a20] text-[#f7efe5] hover:bg-[#3a2e36]'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {isSelected ? 'Selecionada · Contratar' : `Escolher ${band.name}`}
                    </button>
                    <a
                      href={band.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram de ${band.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] text-[#b7aaa2] hover:text-[#f7efe5] hover:border-[#f2a24c]/50 transition-colors duration-150 shrink-0"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {BANDS.map((band) => {
                const isSelected = band.id === activeBand.id;
                return (
                  <button
                    key={band.id}
                    type="button"
                    onClick={() => onSelectBand(band.id)}
                    className={`w-full text-left rounded-[18px] border p-5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${band.accentRing} ${
                      isSelected
                        ? `${band.accentBorder} backdrop-blur-xl backdrop-saturate-150 bg-[rgba(29,24,32,0.6)]`
                        : 'border-[#3a2e36] backdrop-blur-xl backdrop-saturate-150 bg-[rgba(21,19,24,0.52)] hover:border-[#f2a24c]/40 hover:bg-[rgba(29,24,32,0.5)]'
                    }`}
                  >
                    <div className="mb-4 aspect-[16/9] overflow-hidden rounded-[12px] glass-panel-strong">
                      {!imageErrors[band.id] ? (
                        <img
                          src={band.stageImage}
                          alt={band.imageAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => setImageErrors((prev) => ({ ...prev, [band.id]: true }))}
                          className={`h-full w-full object-cover ${band.imagePosition ?? 'object-center'}`}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Music2 className={`h-7 w-7 ${band.accentText}`} aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="flex items-center gap-2.5">
                        <span className={`font-mono-tabular text-sm ${isSelected ? band.accentText : 'text-[#b7aaa2]'}`}>
                          {band.index}.
                        </span>
                        <BandWordmark bandId={band.id} size="card" />
                      </h3>
                      <span className="text-xs text-[#b7aaa2] whitespace-nowrap shrink-0">{band.handle}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#f7efe5]/90">{band.genreLine}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#b7aaa2]">{band.summary}</p>
                  </button>
                );
              })}
            </div>

            <div
              id="repertorio"
              className="lg:col-span-7 rounded-[22px] glass-panel p-6 sm:p-8 flex flex-col justify-between gap-8"
            >
              <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-[#3a2e36] pb-6">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#b7aaa2]">
                      Vertente ativa <span aria-hidden="true">·</span> {activeBand.formationLabel} <span aria-hidden="true">·</span> {activeBand.durationRange}
                    </p>
                    <h3 className="py-1">
                      <BandWordmark bandId={activeBand.id} size="section" />
                    </h3>
                    <p className="text-sm text-[#f7efe5]/85">{activeBand.soundSetup}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookBand(activeBand.id)}
                    className={`self-start px-5 py-2.5 text-xs font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${activeBand.accentBg} ${activeBand.accentBgHover}`}
                  >
                    Solicitar esta vertente
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-[#f7efe5]">Bandas e artistas do repertório</h4>
                    <p className="text-sm text-[#b7aaa2]">{activeBand.repertoireIntro}</p>
                  </div>
                  <ul aria-label={`Artistas do repertório da ${activeBand.name}`} className="flex flex-wrap gap-2">
                    {activeBand.repertoireArtists.map((artist) => (
                      <li
                        key={artist}
                        className="rounded-full border border-[#3a2e36] bg-[#09090b] px-3.5 py-2 text-sm font-medium text-[#f7efe5]"
                      >
                        {artist}
                      </li>
                    ))}
                    <li className="px-1.5 py-2 text-sm text-[#b7aaa2]">entre outros.</li>
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#b7aaa2]">
                <span>
                  Indicado para: <strong className="font-medium text-[#f7efe5]">{activeBand.bestFor}</strong>
                </span>
                <a
                  href={activeBand.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`font-semibold hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${activeBand.accentText}`}
                >
                  {activeBand.linkLabel} ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

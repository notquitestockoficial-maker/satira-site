import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, MapPin } from 'lucide-react';
import { BANDS, WHATSAPP_NUMBER, type BandId, type BandProfile } from '../data/bands';

interface BookingSectionProps {
  activeBand: BandProfile;
  onSelectBand: (id: BandId) => void;
  selectedDate?: string;
}

type SoundOption = 'casa' | 'banda';

export function BookingSection({ activeBand, onSelectBand, selectedDate }: BookingSectionProps) {
  const [venueName, setVenueName] = useState('');
  const [location, setLocation] = useState('');
  const [showDate, setShowDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [distanceKm, setDistanceKm] = useState('');
  const [soundOption, setSoundOption] = useState<SoundOption>('casa');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDate) {
      setShowDate(selectedDate);
      setSubmittedUrl(null);
    }
  }, [selectedDate]);

  const numericDistance = Number(distanceKm);
  const hasValidDistance = distanceKm.trim() !== '' && !Number.isNaN(numericDistance) && numericDistance >= 0;

  const mapsOrigin = encodeURIComponent('Centro, Caraguatatuba - SP');
  const mapsDestination = location.trim() ? `&destination=${encodeURIComponent(location.trim())}` : '';
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${mapsOrigin}${mapsDestination}&travelmode=driving`;

  const formatDatePt = (iso: string) => {
    if (!iso) return '';
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg('');

    if (venueName.trim().length < 2 || location.trim().length < 3) {
      setErrorMsg('Preencha o nome do estabelecimento/evento e o endereço completo.');
      return;
    }

    if (!showDate || !startTime) {
      setErrorMsg('Informe a data e o horário previstos para o show.');
      return;
    }

    if (!acceptedTerms) {
      setErrorMsg('Confirme a leitura do termo de responsabilidade do local.');
      return;
    }

    const soundLabel =
      soundOption === 'casa'
        ? 'O local já possui sistema de P.A.'
        : 'Precisamos que a banda leve som completo';

    const messageLines = [
      `Olá! Quero consultar disponibilidade e orçamento de show:`,
      `• Vertente escolhida: ${activeBand.name} (${activeBand.handle})`,
      `• Estilo: ${activeBand.genreLine}`,
      `• Local / Evento: ${venueName.trim()}`,
      `• Endereço / Cidade: ${location.trim()}`,
      `• Data e horário: ${formatDatePt(showDate)} às ${startTime}`,
      `• Estrutura de som: ${soundLabel}`,
      hasValidDistance ? `• Distância estimada (ida): ${numericDistance} km a partir de Caraguatatuba` : null,
      `• Termo de palco e segurança elétrica: Aceito pelo contratante.`,
    ].filter(Boolean);

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageLines.join('\n'))}`;
    setSubmittedUrl(whatsappUrl);
  };

  return (
    <section id="contratar" className="border-b border-[#3a2e36] bg-[#09090b] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
                Reserva &amp; Orçamento
              </p>
              <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
                Escolha a vertente e envie os dados do show
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#b7aaa2]">
              Você pode alternar entre as três vertentes antes de enviar o pedido. O WhatsApp já recebe a configuração escolhida, o perfil de som necessário e a rota a partir de Caraguatatuba.
            </p>

            <div className="rounded-[22px] border border-[#3a2e36] bg-[#151318] p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-[#b7aaa2]">Vertente selecionada no pedido</p>
                <p className={`text-lg font-bold ${activeBand.accentText}`}>{activeBand.name}</p>
                <p className="text-xs text-[#f7efe5]/85">{activeBand.genreLine}</p>
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-[#3a2e36] pt-4 text-xs">
                <div>
                  <dt className="text-[#b7aaa2]/75">Formação</dt>
                  <dd className="mt-0.5 font-medium text-[#f7efe5]">{activeBand.formationLabel}</dd>
                </div>
                <div>
                  <dt className="text-[#b7aaa2]/75">Duração</dt>
                  <dd className="mt-0.5 font-mono-tabular font-medium text-[#f7efe5]">{activeBand.durationRange}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#b7aaa2]/75">Estrutura</dt>
                  <dd className="mt-0.5 text-[#b7aaa2]">{activeBand.soundSetup}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[22px] border border-[#3a2e36] bg-[#151318] p-6 sm:p-8 space-y-6"
            >
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#f7efe5]">1. Qual vertente de show você deseja?</span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {BANDS.map((band) => {
                    const selected = band.id === activeBand.id;
                    return (
                      <button
                        key={band.id}
                        type="button"
                        onClick={() => {
                          onSelectBand(band.id);
                          setSubmittedUrl(null);
                        }}
                        className={`px-3.5 py-2.5 text-left rounded-xl border text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                          selected
                            ? `${band.accentBorder} bg-[#21191e] ${band.accentText}`
                            : 'border-[#3a2e36] bg-[#1d1820] text-[#b7aaa2] hover:text-[#f7efe5]'
                        }`}
                      >
                        {band.index}. {band.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2 block space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Nome do estabelecimento, festa ou empresa</span>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="Ex.: Quiosque da Orla, Casamento Marina, Festival de Verão"
                    maxLength={100}
                    required
                    className="w-full rounded-xl border border-[#3a2e36] bg-[#21191e] px-3.5 py-2.5 text-sm text-[#f7efe5] placeholder:text-[#b7aaa2]/55 focus:border-[#f2a24c] focus:outline-none"
                  />
                </label>

                <label className="sm:col-span-2 block space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Local e cidade do evento</span>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Rua, bairro e cidade (ex.: Maresias, São Sebastião - SP)"
                    maxLength={200}
                    required
                    className="w-full rounded-xl border border-[#3a2e36] bg-[#21191e] px-3.5 py-2.5 text-sm text-[#f7efe5] placeholder:text-[#b7aaa2]/55 focus:border-[#f2a24c] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Data do show</span>
                  <input
                    type="date"
                    value={showDate}
                    onChange={(e) => setShowDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#3a2e36] bg-[#21191e] px-3.5 py-2.5 text-sm text-[#f7efe5] focus:border-[#f2a24c] focus:outline-none font-mono-tabular"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Horário de início</span>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#3a2e36] bg-[#21191e] px-3.5 py-2.5 text-sm text-[#f7efe5] focus:border-[#f2a24c] focus:outline-none font-mono-tabular"
                  />
                </label>

                <div className="space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Estrutura de som no local</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSoundOption('casa')}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        soundOption === 'casa'
                          ? 'border-[#f2a24c]/55 bg-[#221a20] text-[#ffcd83]'
                          : 'border-[#3a2e36] bg-[#21191e] text-[#b7aaa2] hover:text-[#f7efe5]'
                      }`}
                    >
                      Local tem som
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoundOption('banda')}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        soundOption === 'banda'
                          ? 'border-[#f2a24c]/55 bg-[#221a20] text-[#ffcd83]'
                          : 'border-[#3a2e36] bg-[#21191e] text-[#b7aaa2] hover:text-[#f7efe5]'
                      }`}
                    >
                      Banda leva P.A.
                    </button>
                  </div>
                </div>

                <label className="block space-y-1.5 text-xs font-medium text-[#f7efe5]">
                  <span>Distância de Caraguatatuba (km, ida)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    inputMode="decimal"
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    placeholder="Opcional (ex.: 45)"
                    className="w-full rounded-xl border border-[#3a2e36] bg-[#21191e] px-3.5 py-2.5 text-sm text-[#f7efe5] placeholder:text-[#b7aaa2]/55 focus:border-[#f2a24c] focus:outline-none font-mono-tabular"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 text-xs text-[#b7aaa2]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#f2a24c]" aria-hidden="true" />
                  Saída do Centro de Caraguatatuba
                </span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#f2a24c] hover:text-[#ffcd83] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Calcular rota no Maps
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <details className="rounded-xl border border-[#3a2e36] bg-[#1d1820] p-4 text-xs text-[#b7aaa2]">
                <summary className="cursor-pointer font-medium text-[#f7efe5]">
                  Termo de estrutura, palco e segurança elétrica
                </summary>
                <p className="mt-2.5 leading-relaxed">
                  O contratante garante área segura, coberta quando necessário, e instalação elétrica compatível. Da montagem à desmontagem, o acesso ao palco e aos instrumentos permanece restrito à equipe técnica e aos músicos autorizados.
                </p>
              </details>

              <label className="flex items-start gap-2.5 text-xs text-[#f7efe5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#3a2e36] bg-[#21191e] accent-[#f2a24c]"
                />
                <span>Li e concordo com as condições de palco e instalação elétrica para o evento.</span>
              </label>

              {errorMsg && (
                <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                  {errorMsg}
                </p>
              )}

              {submittedUrl && (
                <div
                  role="status"
                  className="flex flex-col gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5 text-xs text-emerald-100">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">Pedido montado para {activeBand.name}</p>
                      <p className="mt-0.5 text-emerald-200/80">
                        Clique ao lado para enviar a mensagem pronta diretamente no WhatsApp da banda.
                      </p>
                    </div>
                  </div>
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    Abrir WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3a2e36] pt-5">
                <p className="text-xs text-[#b7aaa2]">
                  Cachê sob consulta conforme cidade, duração e estrutura.
                </p>
                <button
                  type="submit"
                  className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${activeBand.accentBg} ${activeBand.accentBgHover}`}
                >
                  Gerar pedido para {activeBand.name}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

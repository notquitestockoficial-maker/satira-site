import { AnimatedIcon } from './AnimatedIcon';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { AZTRAL_SHOW_FORMATS, BANDS, WHATSAPP_NUMBER, type AztralShowFormatId, type BandId, type BandProfile } from '../data/bands';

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
  const [soundOption, setSoundOption] = useState<SoundOption>('casa');
  const [aztralFormat, setAztralFormat] = useState<AztralShowFormatId>('acustico-aos-riffs');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDate) {
      setShowDate(selectedDate);
      setSubmittedUrl(null);
    }
  }, [selectedDate]);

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
      setErrorMsg('Confirme a leitura das condições da solicitação.');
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
      activeBand.id === 'aztral'
        ? `• Formato do show: ${AZTRAL_SHOW_FORMATS.find((f) => f.id === aztralFormat)?.name} (${AZTRAL_SHOW_FORMATS.find((f) => f.id === aztralFormat)?.lineup})`
        : '',
      `• Local / Evento: ${venueName.trim()}`,
      `• Endereço / Cidade: ${location.trim()}`,
      `• Data e horário: ${formatDatePt(showDate)} às ${startTime}`,
      `• Estrutura de som: ${soundLabel}`,
      `• Condições da solicitação e requisitos técnicos: leitura confirmada.`,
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
              Você pode alternar entre as três vertentes antes de enviar o pedido. O WhatsApp já recebe a configuração escolhida, o perfil de som necessário e o endereço informado.
            </p>

            <div className="rounded-[22px] glass-panel p-5 space-y-4">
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
              className="sas-booking p-6 sm:p-8 space-y-6"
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

              {activeBand.id === 'aztral' && (
                <fieldset className="space-y-2">
                  <legend className="block text-xs font-medium text-[#f7efe5]">Formato do show da Aztral</legend>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {AZTRAL_SHOW_FORMATS.map((format) => {
                      const selected = aztralFormat === format.id;
                      return (
                        <button
                          key={format.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setAztralFormat(format.id);
                            setSubmittedUrl(null);
                          }}
                          className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                            selected
                              ? 'border-amber-400/60 bg-[#21191e] text-amber-300'
                              : 'border-[#3a2e36] bg-[#1d1820] text-[#b7aaa2] hover:text-[#f7efe5]'
                          }`}
                        >
                          <span className="block text-xs font-semibold">{format.name}</span>
                          <span className="block text-[11px] opacity-80">{format.lineup}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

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

                </div>
              <details className="rounded-xl glass-panel-strong p-4 text-xs text-[#b7aaa2]">
                <summary className="cursor-pointer font-medium text-[#f7efe5]">
                  Condições da solicitação e requisitos técnicos
                </summary>
                <p className="mt-2.5 leading-relaxed">
                  O pedido consulta disponibilidade e cachê, sem reservar a data. A reserva depende de confirmação expressa e contrato de prestação de serviços artísticos, com regras de pagamento, duração, cancelamento e responsabilidades. A produção deve confirmar área segura, cobertura quando aplicável, instalação elétrica compatível e acesso restrito à equipe durante montagem, show e desmontagem.
                </p>
              </details>

              <details id="privacidade" className="rounded-xl glass-panel-strong text-xs text-[#e0d1c9]">
                <summary className="cursor-pointer">Privacidade no orçamento</summary>
                <p>Os dados preenchidos montam o pedido no seu navegador. Se você optar por enviar no WhatsApp, a equipe recebe a vertente, o formato do show (Aztral), nome e endereço do evento, data, horário e configuração de som para responder ao pedido. O WhatsApp tem política própria. Para consultar, corrigir ou pedir a exclusão dos dados enviados, fale com a equipe pelo mesmo canal.</p>
              </details>
              <label className="flex items-start gap-2.5 text-xs text-[#f7efe5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#3a2e36] bg-[#21191e] accent-[#f2a24c]"
                />
                <span>Li as condições da solicitação e os requisitos técnicos do evento.</span>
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
                    className="sas-anim-btn inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    <AnimatedIcon name="zap" className="h-6 w-6 -ml-1" autoplay />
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
                  className={`sas-anim-btn inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${activeBand.accentBg} ${activeBand.accentBgHover}`}
                >
                  <AnimatedIcon name="estrela" className="h-5 w-5 -ml-1" />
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

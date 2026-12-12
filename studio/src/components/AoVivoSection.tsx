import { Bell, Calendar, Radio } from 'lucide-react';
import { CLUB_URL, LIVE_URL } from './ClubeSection';

export function AoVivoSection() {
  return (
    <section
      id="ao-vivo"
      className="relative border-b border-[#3a2e36] bg-[#09090b] py-20"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
              Transmissão
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              Ao vivo
            </h2>
          </div>

          <a
            href={CLUB_URL}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#3a2e36] bg-[#151318] px-4 py-2 text-xs font-semibold text-[#f7efe5] hover:border-[#f2a24c]/50 hover:text-[#ffcd83]"
          >
            <Bell className="h-3.5 w-3.5 text-[#f2a24c]" aria-hidden="true" />
            Receber avisos de transmissão
          </a>
        </div>

        <div className="relative overflow-hidden rounded-[22px] border border-[#3a2e36] bg-[#100d13]">
          <div className="relative aspect-video max-h-[68svh] w-full overflow-hidden">
            <img
              src="/src/assets/images/satira_ao_vivo_palco.webp"
              alt="Registro de palco ao vivo da banda no Litoral Norte"
              className="h-full w-full object-cover object-[50%_38%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(23, 16, 26, 0.42) 0%, rgba(20, 14, 23, 0.9) 100%)',
              }}
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#f2a24c]/35 bg-[#151318]/85 text-[#f2a24c] backdrop-blur-md">
                <Radio className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="text-xl font-bold tracking-tight text-[#f7efe5] sm:text-2xl">
                Palco ao vivo
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#b7aaa2]">
                Acompanhe as transmissões e os ensaios da Sátira no Litoral Norte.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={LIVE_URL}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f2a24c] px-5 py-2.5 text-xs font-semibold text-[#17100a] transition-colors hover:bg-[#ffcd83] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Abrir transmissão
                </a>
                <a
                  href="#agenda"
                  className="inline-flex items-center gap-2 rounded-full border border-[#3a2e36] bg-[#151318]/90 px-5 py-2.5 text-xs font-semibold text-[#f7efe5] transition-colors hover:border-[#f2a24c]/45 hover:text-[#ffcd83] whitespace-nowrap shrink-0"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Ver agenda de shows
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#3a2e36] bg-[#151318] px-6 py-4 text-xs text-[#b7aaa2] sm:flex-row sm:items-center sm:justify-between">
            <span>
              Consulte as próximas datas na agenda oficial da banda.
            </span>
            <a
              href="#clube"
              className="font-semibold text-[#f2a24c] hover:text-[#ffcd83] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Participar pelo Clube Sátira ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

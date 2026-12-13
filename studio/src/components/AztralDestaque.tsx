import { Guitar, Play } from 'lucide-react';
import { AZTRAL_SHOW_FORMATS } from '../data/bands';
import { BandWordmark } from './BandWordmark';

interface AztralDestaqueProps {
  onBook: () => void;
}

const VIDEOS = [
  {
    src: '/src/assets/videos/aztral_acustico_aos_riffs.mp4',
    poster: '/src/assets/videos/aztral_acustico_aos_riffs.jpg',
    title: 'Do Acústico aos Riffs de Guitarra',
    caption: 'Vídeo de divulgação do formato que começa acústico e termina elétrico.',
  },
  {
    src: '/src/assets/videos/aztral_ao_vivo.mp4',
    poster: '/src/assets/videos/aztral_ao_vivo.jpg',
    title: 'Aztral ao vivo',
    caption: 'Show elétrico da Aztral ao ar livre.',
  },
];

const PHOTOS = [
  { src: '/src/assets/images/aztral_foto_violoes.webp', alt: 'Os três integrantes da Aztral em pé no estúdio, dois segurando violões' },
  { src: '/src/assets/images/aztral_foto_trio.webp', alt: 'Os três integrantes da Aztral de braços cruzados no estúdio' },
];

export function AztralDestaque({ onBook }: AztralDestaqueProps) {
  return (
    <section id="aztral" className="border-b border-[#3a2e36] bg-[#0d0b0e] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-amber-400">Banda principal do SAS</p>
            <h2 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              <BandWordmark bandId="aztral" size="section" />
              <span>o show completo</span>
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#b7aaa2]">
              Rock nacional dos anos 80, 90 e 2000 com o nome mais forte do SAS, para festivais, eventos municipais e
              casas de grande porte no Litoral Norte e na serra. Para espaços menores, a Sátira e o Sintonize são a alternativa.
            </p>
          </div>
          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <button
              type="button"
              onClick={onBook}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 cursor-pointer"
            >
              <Guitar className="h-4 w-4" aria-hidden="true" />
              Contratar a Aztral
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-[#f7efe5]">Três formatos de show</h3>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {AZTRAL_SHOW_FORMATS.map((format, idx) => (
              <li key={format.id} className="rounded-[18px] border border-[#3a2e36] bg-[#151318] p-5 space-y-2">
                <p className="font-mono-tabular text-xs text-amber-400">{String(idx + 1).padStart(2, '0')}</p>
                <p className="text-lg font-bold text-[#f7efe5]">{format.name}</p>
                <p className="text-xs font-medium text-amber-300/90">{format.lineup}</p>
                <p className="text-sm leading-relaxed text-[#b7aaa2]">{format.detail}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {VIDEOS.map((video) => (
            <figure key={video.src} className="space-y-2">
              <div className="overflow-hidden rounded-[18px] border border-[#3a2e36] bg-black aspect-[9/16]">
                <video
                  className="h-full w-full object-cover"
                  src={video.src}
                  poster={video.poster}
                  controls
                  playsInline
                  preload="none"
                  aria-label={video.title}
                />
              </div>
              <figcaption className="text-xs text-[#b7aaa2]">
                <span className="flex items-center gap-1.5 font-semibold text-[#f7efe5]">
                  <Play className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  {video.title}
                </span>
                {video.caption}
              </figcaption>
            </figure>
          ))}
          {PHOTOS.map((photo) => (
            <div key={photo.src} className="overflow-hidden rounded-[18px] border border-[#3a2e36] bg-[#151318] aspect-[3/4] md:aspect-auto lg:aspect-[9/16]">
              <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

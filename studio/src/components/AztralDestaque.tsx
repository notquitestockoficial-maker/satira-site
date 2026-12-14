import { Guitar, Instagram, Play } from 'lucide-react';
import { AZTRAL_SHOW_FORMATS } from '../data/bands';
import { BandWordmark } from './BandWordmark';
import { SoundwaveLottie } from './SoundwaveLottie';

interface AztralDestaqueProps {
  onBook: () => void;
}

const VIDEOS = [
  {
    src: 'https://api-satira.notquitestock.com.br/midia/aztral_acustico_aos_riffs.mp4',
    poster: '/src/assets/images/aztral_acustico_aos_riffs.jpg',
    title: 'Do Acústico aos Riffs de Guitarra',
    caption: 'Vídeo de divulgação do formato que começa acústico e termina elétrico.',
  },
  {
    src: 'https://api-satira.notquitestock.com.br/midia/aztral_ao_vivo.mp4',
    poster: '/src/assets/images/aztral_ao_vivo.jpg',
    title: 'Aztral ao vivo',
    caption: 'Show elétrico da Aztral ao ar livre.',
  },
];

const PHOTOS = [
  { src: '/src/assets/images/aztral_foto_violoes.webp', alt: 'Os três integrantes da Aztral em pé no estúdio, dois segurando violões' },
  { src: '/src/assets/images/aztral_foto_trio.webp', alt: 'Os três integrantes da Aztral de braços cruzados no estúdio' },
  { src: '/src/assets/images/aztral_foto_laranja.webp', alt: 'Os três integrantes da Aztral no estúdio, um de camisa laranja ao centro' },
  { src: '/src/assets/images/aztral_foto_aerea.webp', alt: 'Os três integrantes da Aztral vistos de cima, com a bateria Aztral ao fundo' },
];

const MEMBERS = [
  { name: 'Vitor Sátiro', role: 'Voz e bateria', note: 'Passou por Sátira, Revolusom Reggae e Terra Forte.' },
  { name: 'Lincoln Melo', role: 'Guitarra e violão', note: 'Na música desde 2004; passou por Mazdha e Sátira e toca na Terra Forte.' },
  { name: 'Matheus Marques', role: 'Contrabaixo', note: 'Passou por Bienall, Mazdha, Jack’s, Hell Dogs e Supersonika.' },
];

export function AztralDestaque({ onBook }: AztralDestaqueProps) {
  return (
    <section id="aztral" className="border-b border-[#3a2e36] bg-[#0d0b0e] py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-amber-400">Banda principal do SAS · Rock Nacional · Hardcore · Reggae · Ska</p>
            <h2 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              <BandWordmark bandId="aztral" size="section" />
              <span>o show completo</span>
            </h2>
            <p className="text-lg font-medium text-[#f7efe5]">Rock nacional com alma urbana e essência do litoral.</p>
            <p className="max-w-2xl text-base leading-relaxed text-[#b7aaa2]">
              Criada em 24 de novembro de 2025 por três amigos com mais de 20 anos de música, a Aztral revisita os clássicos
              do rock nacional dos anos 80, 90 e 2000, com influência de Charlie Brown Jr., O Rappa, CPM 22 e Tihuana. É o nome
              mais forte do SAS, para festivais, eventos municipais e casas de grande porte. Para espaços menores, a Sátira e o
              Sintonize são a alternativa.
            </p>
            <p className="text-sm text-[#b7aaa2]">
              <strong className="font-medium text-[#f7efe5]">Onde toca:</strong> Litoral Norte de São Paulo, Vale do Paraíba, São Paulo e região.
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
              <li key={format.id} className="rounded-[18px] glass-panel p-5 space-y-2">
                <p className="font-mono-tabular text-xs text-amber-400">{String(idx + 1).padStart(2, '0')}</p>
                <p className="text-lg font-bold text-[#f7efe5]">{format.name}</p>
                <p className="text-xs font-medium text-amber-300/90">{format.lineup}</p>
                <p className="text-sm leading-relaxed text-[#b7aaa2]">{format.detail}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h3 className="text-sm font-semibold text-[#f7efe5]">Integrantes</h3>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {MEMBERS.map((member) => (
                <li key={member.name} className="rounded-[18px] glass-panel p-4 space-y-1">
                  <p className="text-base font-bold text-[#f7efe5]">{member.name}</p>
                  <p className="text-xs font-medium text-amber-300/90">{member.role}</p>
                  <p className="text-xs leading-relaxed text-[#b7aaa2]">{member.note}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <h3 className="text-sm font-semibold text-[#f7efe5]">Estrutura própria</h3>
            <p className="rounded-[18px] glass-panel p-4 text-sm leading-relaxed text-[#b7aaa2]">
              Para bares, pubs e eventos de pequeno e médio porte, a banda leva o próprio som: 2 PAs, 1 retorno, 1 subgrave,
              mesa de 8 canais, amplificadores de guitarra e de baixo, 2 microfones de voz e 4 de bateria.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {VIDEOS.map((video) => (
            <figure key={video.src} className="mx-auto w-full max-w-[360px] space-y-2">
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
        </div>

        <div className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#f7efe5]">
            Podcast &amp; exposição
            <SoundwaveLottie className="h-5 w-5" />
          </h3>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-[18px] border border-[#3a2e36] bg-black lg:col-span-7 aspect-video">
              <iframe
                className="h-full w-full"
                src="https://www.youtube.com/embed/igJc9N5oOaw"
                title="Sons da Praia com Miguel Tavares - Entrevista Aztral"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="space-y-3 lg:col-span-5">
              <div className="rounded-[18px] glass-panel p-5 space-y-2">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#f7efe5]">
                  <Play className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Sons da Praia com Miguel Tavares
                </p>
                <p className="text-sm leading-relaxed text-[#b7aaa2]">
                  Entrevista da Aztral no podcast Sons da Praia, falando sobre a trajetória e os próximos passos da banda.
                </p>
              </div>
              <a
                href="https://www.instagram.com/reel/DZkQ-mRRVFE/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[18px] glass-panel p-4 transition-colors hover:border-amber-400/40"
              >
                <Instagram className="h-4 w-4 flex-none text-amber-400" aria-hidden="true" />
                <span className="text-sm font-medium text-[#f7efe5]">
                  Salve do Detonautas pra Aztral &middot; ver reel no Instagram
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PHOTOS.map((photo) => (
            <div key={photo.src} className="overflow-hidden rounded-[18px] glass-panel aspect-[3/4]">
              <img src={photo.src} alt={photo.alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>

        <p className="text-center text-sm font-medium tracking-[0.08em] uppercase text-amber-400">Aztral · Da alma para o palco.</p>
      </div>
    </section>
  );
}

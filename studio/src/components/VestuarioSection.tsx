import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

interface WardrobeItem {
  id: 'preta' | 'branca';
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  inquiryUrl: string;
}

const WARDROBE_ITEMS: WardrobeItem[] = [
  {
    id: 'preta',
    title: 'Camiseta preta',
    subtitle: 'NQS × SÁTIRA · Edição de palco',
    image: '/src/assets/images/satira_camiseta_preta.webp',
    alt: 'Camiseta preta da coleção NQS × SÁTIRA',
    inquiryUrl: 'https://www.instagram.com/oficialsatira/',
  },
  {
    id: 'branca',
    title: 'Camiseta branca',
    subtitle: 'NQS × SÁTIRA · Edição solar',
    image: '/src/assets/images/satira_camiseta_branca.webp',
    alt: 'Camiseta branca da coleção NQS × SÁTIRA',
    inquiryUrl: 'https://www.instagram.com/oficialsatira/',
  },
];

export function VestuarioSection() {
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);

  useEffect(() => {
    if (zoomIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setZoomIndex(null);
      } else if (event.key === 'ArrowRight') {
        setZoomIndex((prev) => (prev === null ? 0 : (prev + 1) % WARDROBE_ITEMS.length));
      } else if (event.key === 'ArrowLeft') {
        setZoomIndex((prev) =>
          prev === null ? 0 : (prev - 1 + WARDROBE_ITEMS.length) % WARDROBE_ITEMS.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomIndex]);

  const activeItem = zoomIndex !== null ? WARDROBE_ITEMS[zoomIndex] : null;

  return (
    <section
      id="vestuario"
      className="border-b border-[#3a2e36] bg-[#09090b] py-20"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#b7aaa2]">
              NQS × SÁTIRA
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              Coleção de camisetas
            </h2>
          </div>

          <a
            href="https://www.instagram.com/oficialsatira/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#f2a24c] hover:text-[#ffcd83] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Consultar disponibilidade no Instagram
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {WARDROBE_ITEMS.map((item, idx) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-[22px] border border-[#3a2e36] bg-[#151318] transition-colors duration-200 hover:border-[#f2a24c]/45"
            >
              <button
                type="button"
                onClick={() => setZoomIndex(idx)}
                aria-label={`Ampliar foto da ${item.title}`}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#100d13] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2a24c]"
              >
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-[#3a2e36] bg-[#151318]/90 px-3.5 py-1.5 text-xs font-medium text-[#f7efe5] backdrop-blur-md">
                  <Expand className="h-3.5 w-3.5 text-[#f2a24c]" aria-hidden="true" />
                  Ampliar foto
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3a2e36] px-6 py-5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-[#f7efe5]">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-[#b7aaa2]">{item.subtitle}</p>
                </div>

                <a
                  href={item.inquiryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3a2e36] bg-[#1d1820] px-4 py-2 text-xs font-semibold text-[#f7efe5] transition-colors hover:border-[#f2a24c]/55 hover:text-[#ffcd83] whitespace-nowrap shrink-0"
                >
                  Consultar
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada: ${activeItem.title}`}
          onClick={() => setZoomIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-[22px] border border-[#3a2e36] bg-[#151318] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#3a2e36] px-5 py-4">
              <div>
                <p className="text-xs text-[#b7aaa2]">{activeItem.subtitle}</p>
                <h3 className="text-base font-bold text-[#f7efe5]">{activeItem.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setZoomIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + WARDROBE_ITEMS.length) % WARDROBE_ITEMS.length,
                    )
                  }
                  aria-label="Foto anterior"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] bg-[#1d1820] text-[#f7efe5] hover:border-[#f2a24c]/50 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoomIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % WARDROBE_ITEMS.length,
                    )
                  }
                  aria-label="Próxima foto"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] bg-[#1d1820] text-[#f7efe5] hover:border-[#f2a24c]/50 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomIndex(null)}
                  aria-label="Fechar foto ampliada"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3a2e36] bg-[#1d1820] text-[#f7efe5] hover:border-[#f2a24c]/50 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="max-h-[75svh] overflow-hidden bg-[#09090b]">
              <img
                src={activeItem.image}
                alt={activeItem.alt}
                className="mx-auto max-h-[75svh] w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#3a2e36] bg-[#151318] px-5 py-4 text-xs">
              <span className="text-[#b7aaa2]">
                Consulte tamanhos disponíveis direto com a banda.
              </span>
              <a
                href={activeItem.inquiryUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f2a24c] px-4 py-2 font-semibold text-[#17100a] transition-colors hover:bg-[#ffcd83]"
              >
                Consultar no Instagram
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

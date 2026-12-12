import type { BandId } from '../data/bands';

interface BandWordmarkProps {
  bandId: BandId;
  size?: 'nav' | 'card' | 'section';
  showSwoosh?: boolean;
}

export function BandWordmark({ bandId, size = 'card', showSwoosh = true }: BandWordmarkProps) {
  if (bandId === 'satira') {
    const widthClass =
      size === 'nav'
        ? 'w-[78px] sm:w-[92px]'
        : size === 'section'
        ? 'w-[148px] sm:w-[178px]'
        : 'w-[88px]';

    return (
      <span className="inline-flex items-center select-none">
        <img
          src="/src/assets/images/satira_logo_clean.png"
          alt="Sátira"
          referrerPolicy="no-referrer"
          className={`block h-auto aspect-[1232/707] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)] ${widthClass}`}
        />
      </span>
    );
  }

  if (bandId === 'aztral') {
    const widthClass =
      size === 'nav'
        ? 'w-[88px] sm:w-[106px]'
        : size === 'section'
        ? 'w-[170px] sm:w-[205px]'
        : 'w-[104px]';

    return (
      <span className="inline-flex items-center select-none">
        <img
          src="/src/assets/images/aztral_logo_clean.png"
          alt="AZTRAL"
          referrerPolicy="no-referrer"
          className={`block h-auto aspect-[1223/607] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)] ${widthClass}`}
        />
      </span>
    );
  }

  // Sintonize: SINTON!ZE brush-script sticker style
  const sizeClass =
    size === 'nav'
      ? 'text-base md:text-lg'
      : size === 'section'
      ? 'text-2xl sm:text-3xl'
      : 'text-xl';

  const strokeWidth = size === 'nav' ? '4px' : size === 'section' ? '6px' : '5px';

  return (
    <span className="relative inline-flex flex-col items-start -rotate-[2.5deg] select-none">
      <span className={`relative inline-block font-band-grafia leading-none ${sizeClass}`}>
        <span
          aria-hidden="true"
          className="pointer-events-none select-none text-white"
          style={{
            WebkitTextStroke: `${strokeWidth} #ffffff`,
            textShadow: '0 3px 10px rgba(0, 0, 0, 0.55)',
          }}
        >
          SINTON!ZE
        </span>
        <span className="absolute inset-0 text-zinc-950">SINTON!ZE</span>
      </span>

      {showSwoosh && (
        <svg
          viewBox="0 0 180 14"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="mt-0.5 h-2 w-full overflow-visible"
        >
          <path
            d="M4 9.5 C 58 4.2, 124 2.6, 176 4.2 L 166 9.2 C 118 8.2, 56 9.8, 10 12.6 Z"
            fill="#09090b"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          />
        </svg>
      )}
    </span>
  );
}

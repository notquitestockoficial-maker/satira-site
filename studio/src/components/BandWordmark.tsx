import type { BandId } from '../data/bands';

interface BandWordmarkProps {
  bandId: BandId;
  size?: 'nav' | 'card' | 'section';
  showSwoosh?: boolean;
}

export function BandWordmark({ bandId, size = 'card' }: BandWordmarkProps) {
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

  // Sintonize: logo original (letras de estêncil com contorno branco), recortado da arte oficial do duo
  const widthClass =
    size === 'nav'
      ? 'w-[96px] sm:w-[116px]'
      : size === 'section'
      ? 'w-[190px] sm:w-[228px]'
      : 'w-[128px]';

  return (
    <span className="inline-flex items-center select-none">
      <img
        src="/src/assets/images/sintonize_logo_clean.png"
        alt="Sintonize"
        referrerPolicy="no-referrer"
        className={`block h-auto aspect-[1324/302] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.55)] ${widthClass}`}
      />
    </span>
  );
}

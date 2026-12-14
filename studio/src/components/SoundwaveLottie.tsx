import { useEffect, useRef } from 'react';
import lottie, { type AnimationItem } from 'lottie-web/build/player/lottie_light';
import soundwaveData from '../assets/lottie/soundwave.json';

interface SoundwaveLottieProps {
  className?: string;
}

/** Small looping equalizer animation (Lottie) used as a subtle accent near the hero/CTA. */
export function SoundwaveLottie({ className }: SoundwaveLottieProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    let anim: AnimationItem | null = lottie.loadAnimation({
      container: node,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      animationData: soundwaveData,
    });

    return () => {
      anim?.destroy();
      anim = null;
    };
  }, []);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
}

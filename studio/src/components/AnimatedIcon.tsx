import { useEffect, useRef } from 'react';
import lottie, { type AnimationItem } from 'lottie-web/build/player/lottie_light';

/* Ícones animados (Lottie) dos botões do site, no mesmo esquema do site do Coelho Motorsport.
   Tocam uma vez quando aparecem na tela e de novo ao passar o mouse, focar ou tocar no botão (.sas-anim-btn).
   Com "reduzir movimento" ligado no aparelho, ficam parados. Os arquivos são carregados só quando o ícone aparece. */

const fontes = {
  conta: () => import('../assets/lottie/conta.json'),
  ok: () => import('../assets/lottie/ok.json'),
  mapa: () => import('../assets/lottie/mapa.json'),
  zap: () => import('../assets/lottie/zap-loop.json'),
  estrela: () => import('../assets/lottie/estrela.json'),
} as const;
export type NomeIcone = keyof typeof fontes;

const reduzir = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function AnimatedIcon({ name, className, autoplay = false, loop = false }: { name: NomeIcone; className?: string; autoplay?: boolean; loop?: boolean }) {
  const caixa = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const no = caixa.current;
    if (!no) return;
    let anim: AnimationItem | null = null;
    let vivo = true;
    const parado = reduzir();
    const tocar = () => { if (anim && !parado) anim.goToAndPlay(0, true); };
    const botao = no.closest<HTMLElement>('.sas-anim-btn, a, button');

    const iniciar = async () => {
      const dados = (await fontes[name]()).default;
      if (!vivo) return;
      anim = lottie.loadAnimation({ container: no, renderer: 'svg', loop: loop && !parado, autoplay: false, animationData: structuredClone(dados) });
      if (parado) anim.goToAndStop(Math.floor(anim.totalFrames * 0.6), true);
      else if (autoplay || loop) anim.play();
      else anim.goToAndPlay(0, true);
    };

    const visto = new IntersectionObserver(entradas => {
      if (!entradas.some(e => e.isIntersecting)) return;
      visto.disconnect();
      void iniciar();
    }, { rootMargin: '120px' });
    visto.observe(no);

    botao?.addEventListener('pointerenter', tocar);
    botao?.addEventListener('focus', tocar);
    botao?.addEventListener('pointerdown', tocar);
    return () => {
      vivo = false;
      visto.disconnect();
      botao?.removeEventListener('pointerenter', tocar);
      botao?.removeEventListener('focus', tocar);
      botao?.removeEventListener('pointerdown', tocar);
      anim?.destroy();
    };
  }, [name, autoplay, loop]);

  return <span ref={caixa} className={`inline-block shrink-0 [&_svg]:!h-full [&_svg]:!w-full ${className ?? ''}`} aria-hidden="true" />;
}

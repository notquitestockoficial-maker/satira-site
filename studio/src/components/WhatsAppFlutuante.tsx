import { WHATSAPP_NUMBER } from '../data/bands';

const MENSAGEM = 'Olá! Vim pelo site do SAS e quero saber mais sobre os shows.';

/** Botão fixo do WhatsApp no canto da tela: um toque abre a conversa com a SAS. */
export function WhatsAppFlutuante() {
  if (!WHATSAPP_NUMBER) return null;
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(MENSAGEM)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Conversar com a SAS no WhatsApp"
      title="Conversar no WhatsApp"
      className="group fixed bottom-5 right-5 z-[60] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b] sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7 sm:h-8 sm:w-8" fill="currentColor">
        <path d="M16.04 3C8.86 3 3.02 8.8 3.02 15.95c0 2.29.6 4.52 1.75 6.49L3 29l6.73-1.75a13.1 13.1 0 0 0 6.3 1.6h.01c7.18 0 13.02-5.8 13.02-12.95C29.06 8.8 23.22 3 16.04 3Zm0 23.67h-.01a10.9 10.9 0 0 1-5.55-1.52l-.4-.24-4 1.04 1.07-3.88-.26-.4a10.7 10.7 0 0 1-1.66-5.72c0-5.95 4.87-10.78 10.82-10.78 5.95 0 10.81 4.83 10.81 10.78 0 5.94-4.86 10.72-10.82 10.72Zm5.93-8.04c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.24-.7.08-.33-.16-1.38-.5-2.62-1.6-.97-.86-1.62-1.92-1.81-2.25-.19-.32-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.57.08-.87.41-.3.32-1.14 1.11-1.14 2.7s1.17 3.13 1.33 3.35c.16.22 2.3 3.5 5.56 4.9.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.78 2.2-1.54.27-.76.27-1.4.19-1.54-.08-.13-.3-.21-.62-.37Z" />
      </svg>
    </a>
  );
}

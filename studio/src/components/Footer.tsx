import { Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#09090b] py-12 text-xs text-[#b7aaa2]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="space-y-1">
          <p className="text-sm font-bold tracking-tight text-[#f7efe5]">AZTRAL · SÁTIRA · SINTONIZE</p>
          <p>Caraguatatuba &amp; Litoral Norte SP · Três bandas, três propostas de show.</p>
        </div>

        <nav aria-label="Links do rodapé" className="flex flex-wrap items-center gap-x-5 gap-y-0">
          <a href="#vertentes" className="hover:text-[#ffcd83] transition-colors">
            Vertentes
          </a>
          <a href="#ao-vivo" className="hover:text-[#ffcd83] transition-colors">
            Ao vivo
          </a>
          <a href="#clube" className="hover:text-[#ffcd83] transition-colors">
            Clube do Apoiador
          </a>
          <a href="#agenda" className="hover:text-[#ffcd83] transition-colors">
            Agenda
          </a>
          <a href="#vestuario" className="hover:text-[#ffcd83] transition-colors">
            Vestuário
          </a>
          <a href="#termos-de-uso" className="hover:text-[#ffcd83] transition-colors">Termos</a>
          <a href="#politica-de-privacidade" className="hover:text-[#ffcd83] transition-colors">Privacidade</a>
          <a href="#politica-de-cookies" className="hover:text-[#ffcd83] transition-colors">Cookies</a>
          <a href="#contratar" className="hover:text-[#ffcd83] transition-colors">
            Contratar
          </a>
        </nav>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-0">
          <a
            href="https://www.instagram.com/aztraloficial/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#ffcd83] transition-colors"
          >
            <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
            @aztraloficial
          </a>
          <a
            href="https://www.instagram.com/oficialsatira/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#ffcd83] transition-colors"
          >
            <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
            @oficialsatira
          </a>
          <a
            href="https://www.instagram.com/sintonize.musica/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#ffcd83] transition-colors"
          >
            <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
            @sintonize.musica
          </a>
        </div>
      </div>
    </footer>
  );
}

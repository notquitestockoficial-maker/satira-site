import { Gift, HeartHandshake, Mic2, UserRound } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/bands';

export const CLUB_URL = 'https://satira.notquitestock.com.br/#clube';
export const LIVE_URL = 'https://satira.notquitestock.com.br/#ao-vivo';

const clubLinks = [
  { title: 'Minha conta', description: 'Entre ou crie sua conta com uma chave de acesso.', icon: UserRound, href: CLUB_URL },
  { title: 'Descontos', description: 'Consulte no Clube os benefícios da coleção NQS × SÁTIRA.', icon: Gift, href: CLUB_URL },
  {
    title: 'Doar',
    description: 'Apoie gravações, transmissões e os próximos shows da banda.',
    icon: HeartHandshake,
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Quero apoiar o Sátira com uma doação.')}`,
  },
  {
    title: 'Patrocinar',
    description: 'Converse com a banda sobre parcerias para shows e projetos.',
    icon: Mic2,
    href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Quero conversar sobre patrocinar o Sátira.')}`,
  },
];

export function ClubeSection() {
  return (
    <section
      id="clube"
      className="border-b border-[#3a2e36] py-20"
      style={{ background: 'radial-gradient(ellipse at 10% 0%, #35201f 0%, transparent 65%), #121015' }}
    >
      <div className="mx-auto max-w-7xl space-y-10 px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-[#f7efe5] sm:text-4xl">
              Clube Sátira
            </h2>
            <p className="text-sm leading-relaxed text-[#b7aaa2]">
              Acesse sua conta para ativar avisos de shows e transmissões e consultar os benefícios do Clube.
            </p>
          </div>
          <a
            href={CLUB_URL}
            className="inline-flex items-center gap-2 rounded-full bg-[#f2a24c] px-5 py-2.5 text-sm font-semibold text-[#17100a] transition-colors hover:bg-[#ffcd83]"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Acessar o Clube
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {clubLinks.map(({ title, description, icon: Icon, href }) => (
            <a
              key={title}
              href={href}
              className="flex flex-col gap-6 rounded-[18px] border border-[#3a2e36] bg-[#221a20] p-6 text-left transition-colors hover:border-[#f2a24c]/55"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#3a2e36] bg-[#151318] text-[#f2a24c]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-[#f7efe5]">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#b7aaa2]">{description}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

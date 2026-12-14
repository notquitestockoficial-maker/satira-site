export type BandId = 'satira' | 'aztral' | 'sintonize';

export type SetMoment = 'Abertura' | 'Clímax' | 'Encerramento';

export interface SetlistTrack {
  title: string;
  artist: string;
  moment: SetMoment;
  duration: string;
}

export interface BandProfile {
  id: BandId;
  index: string;
  name: string;
  stylizedName: string;
  handle: string;
  instagramUrl: string;
  linkLabel: string;
  genreLine: string;
  formationLabel: string;
  headline: string;
  summary: string;
  bestFor: string;
  durationRange: string;
  soundSetup: string;
  energyLevel: string;
  stageImage: string;
  imageAlt: string;
  imagePosition?: string;
  accentText: string;
  accentBg: string;
  accentBgHover: string;
  accentRing: string;
  accentSubtleBg: string;
  accentBorder: string;
  setlist: SetlistTrack[];
  repertoireIntro: string;
  repertoireArtists: string[];
}

export interface SharedMember {
  id: string;
  number: string;
  roleTitle: string;
  coreInstrument: string;
  inSintonizeDuo: boolean;
  adaptations: Record<BandId, string>;
}

export interface CircuitVenue {
  venue: string;
  city: string;
  bandLabel: string;
  context: string;
}

export interface AgendaShow {
  id?: string;
  date: string;
  time?: string;
  title: string;
  place: string;
  address?: string;
  band: string;
  link: string;
}

/** Agenda fixa de reserva. A agenda editável vem da API do Clube (/agenda) e é somada a esta. */
export const AGENDA_SHOWS: AgendaShow[] = [
  {
    date: '2026-12-19',
    time: '20:00',
    title: 'Caraguá em Movimento',
    place: 'Mirante do Camaroeiro · Caraguatatuba',
    address: 'Rua Prainha · Caraguatatuba (SP)',
    band: 'Aztral',
    link: '',
  },
  {
    date: '2026-12-19',
    time: '14:00',
    title: 'Aztral no Quiosque da Joana',
    place: 'Quiosque da Joana · Caraguatatuba',
    address: 'Av. Dr. Arthur da Costa Filho, 2280 · Sumaré · Caraguatatuba (SP)',
    band: 'Aztral',
    link: '',
  },
  {
    date: '2026-12-15',
    time: '19:30',
    title: 'Aztral na Resenha Conveniência',
    place: 'Resenha Conveniência · Caraguatatuba',
    band: 'Aztral',
    link: '',
  },
  {
    date: '2026-11-20',
    title: 'Rock Jam Session',
    place: 'Praça de Eventos do Porto Novo · Caraguatatuba',
    band: 'Sátira',
    link: 'https://www.instagram.com/oficialsatira/reel/Df2hIe8Oew0/',
  },
  {
    date: '2026-08-28',
    title: 'Sexta com Sátira',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/Dce6rnnROOF/',
  },
  {
    date: '2026-06-04',
    title: 'Sátira no Rock Bar',
    place: 'Rock Bar Caraguá · Caraguatatuba',
    band: 'Sátira',
    link: 'https://www.instagram.com/rockbarcaragua/p/DZFxqVHulCe/',
  },
  {
    date: '2026-04-11',
    title: 'Sátira no Rock Bar',
    place: 'Rock Bar Caraguá · Caraguatatuba',
    band: 'Sátira',
    link: 'https://www.instagram.com/rockbarcaragua/p/DWzycEijcsg/',
  },
  {
    date: '2026-03-06',
    title: 'Sextou com Sátira',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/DVe2DHvjp_A/',
  },
  {
    date: '2026-02-27',
    title: 'Música boa no Lanopico',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/DVLtzrtETfV/',
  },
  {
    date: '2026-02-13',
    title: 'Carna lá no Pico',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/DUgY_rtkQhP/',
  },
  {
    date: '2026-01-23',
    title: 'Programação de verão no Lanopico',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/DT0d154EbkG/',
  },
  {
    date: '2026-01-04',
    title: 'Primeiro domingo do ano no Lanopico',
    place: 'Lanopico Bar · Maresias',
    band: 'Sátira',
    link: 'https://www.instagram.com/lanopico_/p/DS59CeFkdut/',
  },
  {
    date: '2026-01-01',
    title: 'Primeiro show do ano',
    place: 'Litoral Norte · SP',
    band: 'Sátira',
    link: 'https://www.instagram.com/oficialsatira/reel/DS_0EYfDN3d/',
  },
];

export type AztralShowFormatId = 'acustico' | 'eletrico' | 'acustico-aos-riffs';

export const AZTRAL_SHOW_FORMATS: Array<{ id: AztralShowFormatId; name: string; lineup: string; detail: string }> = [
  { id: 'acustico', name: 'Acústico', lineup: 'Violão, baixo e bateria', detail: 'Clássicos do rock nacional em versão acústica, para eventos de clima mais leve.' },
  { id: 'eletrico', name: 'Elétrico', lineup: 'Guitarra, baixo e bateria', detail: 'O show completo de rock, com riffs e pressão de palco do começo ao fim.' },
  { id: 'acustico-aos-riffs', name: 'Do Acústico aos Riffs de Guitarra', lineup: '1º bloco acústico · 2º bloco elétrico', detail: 'A banda abre no formato acústico e vira a chave para o elétrico no segundo bloco.' },
];

export const BANDS: BandProfile[] = [
  {
    id: 'aztral',
    index: '01',
    name: 'Aztral',
    stylizedName: 'AZTRAL',
    handle: '@aztraloficial',
    instagramUrl: 'https://www.instagram.com/aztraloficial/',
    linkLabel: 'Ver @aztraloficial',
    genreLine: 'Rock Nacional',
    formationLabel: 'Banda completa · 3 músicos',
    headline: 'A banda principal do SAS: clássicos do rock nacional com pressão de festival.',
    summary:
      'O nome mais forte do SAS. Três integrantes, com Lincoln e Vitor também na Sátira, em três formatos de show: Acústico, Elétrico ou Do Acústico aos Riffs de Guitarra. Refrões que todo mundo canta junto para festivais, eventos municipais e casas de grande porte, no Litoral Norte e na serra.',
    bestFor: 'Festivais, eventos municipais, motofests, casas noturnas e pubs de rock',
    durationRange: '2h30 a 3h00',
    soundSetup: '3 músicos · Overdrive encorpado, riffs de guitarra marcantes, baixo agressivo e bateria pesada',
    energyLevel: 'Alta voltagem',
    stageImage: '/src/assets/images/aztral_card_estudio_2026.jpg',
    imageAlt: 'A Aztral no estúdio: baixista e guitarrista em pé e o baterista atrás do bumbo com o logo Aztral',
    imagePosition: 'object-[50%_30%]',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-400 text-zinc-950',
    accentBgHover: 'hover:bg-amber-300',
    accentRing: 'focus-visible:ring-amber-400',
    accentSubtleBg: 'bg-amber-400/10',
    accentBorder: 'border-amber-400/40',
    repertoireIntro: 'Rock nacional dos anos 80, 90 e 2000.',
    repertoireArtists: ['Biquíni', 'Charlie Brown Jr', 'CPM22', 'Detonautas', 'Ira!', 'Mamonas Assassinas', 'Paralamas', 'RPM', 'Tihuana', 'Titãs', 'Ultraje'],
    setlist: [
      { title: 'Tempo Perdido', artist: 'Legião Urbana', moment: 'Abertura', duration: '04:10' },
      { title: 'Aluga-se / Meu Erro', artist: 'Paralamas', moment: 'Abertura', duration: '03:50' },
      { title: 'Zóio de Lula', artist: 'Charlie Brown Jr', moment: 'Clímax', duration: '04:15' },
      { title: 'Pescador de Ilusões', artist: 'O Rappa', moment: 'Clímax', duration: '04:35' },
      { title: 'Mulher de Fases', artist: 'Raimundos', moment: 'Encerramento', duration: '03:40' },
      { title: 'Um Minuto para o Fim do Mundo', artist: 'CPM22', moment: 'Encerramento', duration: '03:55' },
    ],
  },
  {
    id: 'satira',
    index: '02',
    name: 'Sátira',
    stylizedName: 'SÁTIRA',
    handle: '@oficialsatira',
    instagramUrl: 'https://www.instagram.com/oficialsatira/',
    linkLabel: 'Ver @oficialsatira',
    genreLine: 'Reggae · Brasilidades',
    formationLabel: 'Banda completa · 4 músicos',
    headline: 'Reggae de raiz, grooves solares e brasilidades que conectam toda a pista.',
    summary:
      'Formação elétrica completa focada no reggae nacional e internacional somado a clássicos da música brasileira. Ideal para casas à beira-mar, festivais, pôr do sol e eventos abertos.',
    bestFor: 'Bares da praia, quiosques, pôr do sol e eventos de médio porte',
    durationRange: '2h30 a 3h00',
    soundSetup: '4 músicos · Guitarras limpas e skank reggae, subgrave firme, bateria one-drop e brasilidades',
    energyLevel: 'Solar e envolvente',
    stageImage: '/src/assets/images/satira_card_trio_2026.jpg',
    imageAlt: 'Os três integrantes da Sátira sorrindo com baixo, guitarra e baquetas, e o logotipo oficial Sátira',
    imagePosition: 'object-[50%_10%]',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-400 text-zinc-950',
    accentBgHover: 'hover:bg-emerald-300',
    accentRing: 'focus-visible:ring-emerald-400',
    accentSubtleBg: 'bg-emerald-400/10',
    accentBorder: 'border-emerald-400/40',
    repertoireIntro: 'Reggae e brasilidades.',
    repertoireArtists: ['Charlie Brown Jr', 'Mato Seco', 'Nando Reis', 'Natiruts', 'O Rappa', 'Planta e Raiz', 'Rael', 'Seu Jorge'],
    setlist: [
      { title: 'Tudo Nos É Dado', artist: 'Mato Seco', moment: 'Abertura', duration: '04:40' },
      { title: 'Desenho de Deus', artist: 'Armandinho', moment: 'Abertura', duration: '03:45' },
      { title: 'Liberdade pra Dentro da Cabeça', artist: 'Natiruts', moment: 'Clímax', duration: '04:05' },
      { title: 'País Tropical', artist: 'Jorge Ben Jor', moment: 'Clímax', duration: '04:20' },
      { title: 'Could You Be Loved', artist: 'Bob Marley', moment: 'Encerramento', duration: '04:00' },
      { title: 'Anunciação', artist: 'Alceu Valença', moment: 'Encerramento', duration: '04:15' },
    ],
  },
  {
    id: 'sintonize',
    index: '03',
    name: 'Sintonize',
    stylizedName: 'SINTON!ZE',
    handle: '@sintonize.musica',
    instagramUrl: 'https://www.instagram.com/p/C-Yi-otuIjj/',
    linkLabel: 'Ver registro no Instagram',
    genreLine: 'Duo Acústico · Pop Rock / Reggae / MPB',
    formationLabel: 'Duo acústico · 2 integrantes da banda',
    headline: 'Formato enxuto com violões, cajón e vozes para bistrôs, recepções e luaus.',
    summary:
      'Dois integrantes da mesma equipe levam o repertório de Pop Rock, Reggae e MPB em formato de Duo Acústico, para espaços menores ou eventos intimistas, mantendo a entrega musical sem exigir palco grande.',
    bestFor: 'Restaurantes, bistrôs, casamentos na praia, coquetéis e eventos corporativos',
    durationRange: '2h00 a 3h00',
    soundSetup: '2 músicos · Violão aço/nylon, cajón e percussão de pé, duas vozes e P.A. compacto',
    energyLevel: 'Intimista e versátil',
    stageImage: '/src/assets/images/sintonize_card_duo_2026.jpg',
    imagePosition: 'object-[50%_22%]',
    imageAlt: 'Os dois integrantes do duo Sintonize sentados com violões diante de uma parede de plantas, com o nome Sintonize',
    accentText: 'text-orange-400',
    accentBg: 'bg-orange-400 text-zinc-950',
    accentBgHover: 'hover:bg-orange-300',
    accentRing: 'focus-visible:ring-orange-400',
    accentSubtleBg: 'bg-orange-400/10',
    accentBorder: 'border-orange-400/40',
    repertoireIntro: 'Mistura os repertórios da Aztral e da Sátira e acrescenta outros nomes.',
    repertoireArtists: ['1Kilo', 'Armandinho', 'Djavan', 'Hungria', 'Tribalistas', 'Vanessa da Mata', 'Vitor Kley'],
    setlist: [
      { title: 'Oceano', artist: 'Djavan', moment: 'Abertura', duration: '04:10' },
      { title: 'Presente de um Beija-Flor', artist: 'Natiruts', moment: 'Abertura', duration: '03:50' },
      { title: 'All Star', artist: 'Nando Reis', moment: 'Clímax', duration: '03:35' },
      { title: 'Vamos Fugir', artist: 'Skank', moment: 'Clímax', duration: '04:05' },
      { title: 'Burguesinha', artist: 'Seu Jorge', moment: 'Encerramento', duration: '04:00' },
      { title: 'Vou Deixar', artist: 'Skank', moment: 'Encerramento', duration: '04:15' },
    ],
  }
];

// Funções da formação da Sátira. A Aztral tem formação própria de 3 integrantes (só Lincoln e Vitor tocam nas duas).
export const SHARED_MEMBERS: SharedMember[] = [
  {
    id: 'voz-base',
    number: '01',
    roleTitle: 'Voz Principal & Cordas',
    coreInstrument: 'Guitarra Base · Violão Aço',
    inSintonizeDuo: true,
    adaptations: {
      satira: 'Skank reggae limpo, levadas de brasilidades e interpretação vocal solar.',
      aztral: 'Guitarras com overdrive de rock nacional e condução enérgica de frente.',
      sintonize: 'Violão aço e voz principal conduzindo Pop Rock, Reggae e MPB no Duo.',
    },
  },
  {
    id: 'guitarra-solo',
    number: '02',
    roleTitle: 'Guitarra Solo, Arranjos & Voz',
    coreInstrument: 'Guitarra · Violão & Percussão',
    inSintonizeDuo: true,
    adaptations: {
      satira: 'Timbres com delay dub, frases melódicas de reggae e dobras nos refrões.',
      aztral: 'Riffs clássicos do rock brasileiro, solos com distorção e backing vocals.',
      sintonize: 'Segunda frente do Duo Acústico alternando violão, cajón e harmonias vocais.',
    },
  },
  {
    id: 'baixo',
    number: '03',
    roleTitle: 'Contrabaixo & Base Harmônica',
    coreInstrument: 'Baixo Elétrico 4/5 cordas',
    inSintonizeDuo: false,
    adaptations: {
      satira: 'Subgrave profundo e linhas pulsantes características do reggae roots.',
      aztral: 'Baixo com ataque firme e pegada direta para sustentar o rock nacional.',
      sintonize: 'Na versão Duo Acústico a base grave é absorvida pela dinâmica de violão e cajón.',
    },
  },
  {
    id: 'bateria',
    number: '04',
    roleTitle: 'Bateria & Groove',
    coreInstrument: 'Kit Acústico Completo',
    inSintonizeDuo: false,
    adaptations: {
      satira: 'One-drop reggae, caixa estalada e percussão rítmica para brasilidades.',
      aztral: 'Bumbo marcado, condução aberta de prato e viradas de rock de arena.',
      sintonize: 'Na versão Duo Acústico o pulso rítmico migra para o cajón e meia-lua.',
    },
  },
];

export const CIRCUIT_VENUES: CircuitVenue[] = [
  {
    venue: 'Aloha Spirit Festival',
    city: 'Praia do Centro · Caraguatatuba',
    bandLabel: 'Aztral / Sátira',
    context: 'Palco aberto à beira-mar em festival esportivo',
  },
  {
    venue: 'Lanopico Bar',
    city: 'Maresias · São Sebastião',
    bandLabel: 'Sátira',
    context: 'Temporada regular de reggae e brasilidades',
  },
  {
    venue: 'Praça de Eventos do Porto Novo',
    city: 'Caraguatatuba',
    bandLabel: 'Aztral & Sátira',
    context: 'Programação cultural e palcos abertos',
  },
  {
    venue: 'Complexo Turístico do Camaroeiro',
    city: 'Caraguatatuba',
    bandLabel: 'Aztral',
    context: 'Eventos públicos e festivais de rock e música ao vivo',
  },
  {
    venue: 'Restaurantes, Bistrôs & Eventos Privados',
    city: 'Litoral Norte SP',
    bandLabel: 'Sintonize',
    context: 'Formato Duo Acústico de Pop Rock, Reggae e MPB',
  },
];

export const WHATSAPP_NUMBER = import.meta.env.VITE_SATIRA_WHATSAPP as string;

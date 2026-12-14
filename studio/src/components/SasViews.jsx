import * as react from 'react'
import * as runtime from 'react/jsx-runtime'
import './sas-ui.css'

const images = '/src/assets/images/'
const archive = '/src/assets/images/show-'
const sponsorship = 'https://wa.me/5512991094862?text='

const bands = [
  { shirt: 'nqs_x_aztral_camiseta_preta.webp', name: 'Aztral', logo: 'aztral_logo_clean.png', photos: { 'band-shirt': 'aztral_camiseta_preta.webp', cup: 'aztral_copo_preto.webp', hoodie: 'aztral_canguru_preto.webp' }, accent: '#ffd153', theme: 'Rock nacional', handle: 'aztraloficial' },
  { shirt: 'satira_camiseta_preta.webp', name: 'Sátira', logo: 'satira_logo_clean.png', accent: '#00e6ad', theme: 'Reggae e brasilidades', handle: 'oficialsatira' },
  { shirt: 'nqs_x_sintonize_camiseta_preta.webp', name: 'Sintonize', mark: 'SINTON!ZE', accent: '#ffa43e', theme: 'Duo acústico', handle: 'sintonize.musica' }
]

const venues = {
  'Aloha Spirit Festival': { area: 'Caraguatatuba', photo: 'https://alohaspiritmidia.com.br/wp-content/uploads/2025/08/aloha-spirit-catagua-jpg-640x640.jpg', source: 'https://alohaspiritmidia.com.br/competicoes/aloha-spirit-confirma-caraguatatuba-no-mapa-dos-grandes-eventos-aquaticos/' },
  'Lanopico Bar': { area: 'Maresias · São Sebastião', photo: archive + 'Dce6rnnROOF.webp', source: 'https://www.instagram.com/lanopico_/p/Dce6rnnROOF/' },
  'Praça de Eventos do Porto Novo': { area: 'Caraguatatuba', photo: archive + 'Df2hIe8Oew0.webp', source: 'https://www.instagram.com/oficialsatira/reel/Df2hIe8Oew0/' },
  'Complexo Turístico do Camaroeiro': { area: 'Caraguatatuba', source: 'https://www.caraguatatuba.sp.gov.br/pmc/wp-content/uploads/2022/12/12_28-Fique-por-dentro-de-tudo-o-que-acontece-em-Caragua-e-que-foi-publicado-hoje-na-midia.pdf#page=27' }
}

function createSasViews(runtime, react) {
  const { useState, useEffect, useRef } = react
  const node = (tag, props, ...children) =>
    children.length > 1 ? runtime.jsxs(tag, { ...props, children }) :
    runtime.jsx(tag, children.length ? { ...props, children: children[0] } : props)
  const link = (title, href, className = 'sas-pill') => node('a', { href, className }, title)
  const clubButton = (title, view = 'conta', className = 'sas-pill') => node('button', { type: 'button', className, 'data-clube-open': view, 'aria-haspopup': 'dialog' }, title)
  const cardLogo = band => band.logo
    ? node('img', { src: images + band.logo, alt: band.name })
    : node('span', { className: 'sas-wordmark' }, band.mark)
  const section = (id, title, description, ...content) => node('section', { id, className: 'sas-section' },
    node('div', { className: 'sas-inner' },
      node('h2', {}, title), node('p', { className: 'sas-muted' }, description), ...content))

  function Navigation() {
    return node('nav', { className: 'sas-nav', 'aria-label': 'Navegação principal' },
      link('Bandas', '#vertentes'), link('Agenda', '#agenda'), link('Vestuário', '#vestuario'), link('Clube', '#clube'))
  }

  function VenueCard({ venue }) {
    const [turned, setTurned] = useState(false)
    const details = venues[venue.venue] || {}
    const area = details.area || venue.city
    const title = turned ? 'Mostrar capa' : 'Ver detalhes'
    return node('article', { className: 'sas-venue' },
      node('button', { type: 'button', className: 'sas-venue-button', 'aria-label': title + ': ' + venue.venue,
        'aria-expanded': turned, onClick: () => setTurned(!turned) },
        node('span', { className: 'sas-venue-face', 'data-turned': turned },
          !turned && details.photo && node('img', { src: details.photo, alt: '', loading: 'lazy' }),
          node('span', { className: 'sas-venue-caption' },
            node('span', { className: 'sas-muted' }, area),
            node('strong', {}, venue.venue),
            turned ? node('span', {}, venue.bandLabel + ' · ' + venue.context) : node('span', {}, title)))),
      turned && details.source && link('Ver registro', details.source))
  }

  function Venues({ items }) {
    const row = useRef(null)
    const [edges, setEdges] = useState({ start: true, end: false })
    const update = () => {
      const el = row.current
      if (!el) return
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
    }
    useEffect(() => {
      update()
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }, [])
    const go = dir => {
      const el = row.current
      if (!el) return
      const card = el.querySelector('.sas-venue')
      const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * .8
      el.scrollBy({ left: dir * step, behavior: 'smooth' })
    }
    const arrow = (dir, label, disabled) => node('button', {
      type: 'button', className: 'sas-venue-arrow', 'data-dir': dir > 0 ? 'next' : 'prev',
      'aria-label': label, disabled, onClick: () => go(dir)
    }, node('svg', { viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' },
      node('path', { d: dir > 0 ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6' })))
    return node('div', { className: 'sas-venue-wrap', 'data-start': edges.start, 'data-end': edges.end },
      arrow(-1, 'Ver palcos anteriores', edges.start),
      node('div', { ref: row, onScroll: update, className: 'sas-venue-row', tabIndex: 0, role: 'region', 'aria-label': 'Palcos por cidade' },
        items.map(venue => runtime.jsx(VenueCard, { venue }, venue.venue))),
      arrow(1, 'Ver mais palcos', edges.end))
  }

  function Merch() {
    const [active, setActive] = useState(0)
    const band = bands[active]
    const products = [
      ['shirt', 'Camiseta NQS × ' + band.name, 'Edição de colaboração'],
      ['band-shirt', 'Camiseta ' + band.name, band.photos ? 'Logo no peito e grande nas costas' : 'Arte exclusiva da banda'],
      ['cup', 'Copo ' + band.name, band.photos ? 'Copo preto com o logo' : 'Arte da banda'],
      ['hoodie', 'Jaqueta canguru ' + band.name, band.photos ? 'Logo no peito e grande nas costas' : 'Costas com a assinatura da banda']
    ]
    return section('vestuario', 'Vestuário das bandas', 'Escolha uma banda para ver as peças. As artes novas são prévias da coleção.',
      node('div', { className: 'sas-segment', role: 'group', 'aria-label': 'Selecionar kit de vestuário' },
        bands.map((item, index) => runtime.jsx('button', {
          type: 'button', className: 'sas-pill', 'aria-pressed': active === index,
          onClick: () => setActive(index), children: item.name
        }, item.name))),
      node('div', { className: 'sas-grid', style: { '--band-accent': band.accent }, 'aria-label': 'Kit ' + band.name },
        products.map(([type, name, description]) => runtime.jsxs('article', { className: 'sas-product', children: [
          type === 'shirt' && band.shirt
            ? node('img', { className: 'sas-product-photo', src: images + band.shirt, alt: 'Frente e costas da camiseta NQS × ' + band.name, loading: 'lazy' })
            : band.photos && band.photos[type]
            ? node('img', { className: 'sas-product-photo', src: images + band.photos[type], loading: 'lazy',
                alt: type === 'cup' ? 'Copo preto com o logo da ' + band.name
                  : (type === 'hoodie' ? 'Jaqueta canguru preta' : 'Camiseta preta') + ' da ' + band.name + ': frente com logo pequeno no peito e costas com logo grande' })
            : node('div', { className: 'sas-mockup', role: 'img', 'aria-label': 'Prévia de ' + name },
              node('div', { className: 'sas-garment sas-' + (type === 'band-shirt' ? 'shirt' : type) },
                node('div', { className: 'sas-garment-print', 'aria-hidden': true },
                  type === 'shirt' && node('span', { className: 'sas-nqs' }, 'NQS ×'), cardLogo(band))),
              node('span', { className: 'sas-mockup-note' }, type === 'hoodie' ? 'Vista das costas' : 'Prévia')),
          node('div', { className: 'sas-product-copy' }, node('h3', {}, name), node('p', { className: 'sas-muted' }, description))
        ] }, type))),
      link('Consultar kit de ' + band.name, 'https://www.instagram.com/' + band.handle + '/', 'sas-pill sas-primary'))
  }

  function Club() {
    const [active, setActive] = useState(0)
    const band = bands[active]
    const perks = ['Benefícios e promoções exclusivas', 'Avisos de shows e transmissões', 'Pedidos de música', 'Oportunidades para conhecer os integrantes']
    return section('clube', 'Clube do Apoiador', 'Escolha a banda que você quer apoiar e acompanhe as oportunidades do Clube.',
      node('div', { className: 'sas-segment', role: 'group', 'aria-label': 'Escolher banda para apoiar' },
        bands.map((item, index) => runtime.jsx('button', { type: 'button', className: 'sas-pill', 'aria-pressed': active === index,
          onClick: () => setActive(index), children: item.name }, item.name))),
      node('ul', { className: 'sas-perks' }, perks.map(item => runtime.jsx('li', { children: item }, item))),
      node('div', { className: 'sas-segment' },
        clubButton('Acessar minha conta'),
        clubButton('Avisos de shows', 'avisos'),
        link('Seja nosso patrocinador', sponsorship + encodeURIComponent('Olá! Quero conversar sobre patrocinar ' + band.name + '.'), 'sas-pill sas-primary')))
  }

  function Live() {
    const [status, setStatus] = useState({ loading: true })
    const check = () => {
      setStatus({ loading: true })
      // Consulta a sessão antes: sem conta, não pede a transmissão (evita um 401 a cada visita).
      const api = 'https://api-satira.notquitestock.com.br'
      fetch(api + '/session', { credentials: 'include', cache: 'no-store' })
        .then(response => response.ok ? response.json() : Promise.reject(new Error('unavailable')))
        .then(session => session.member ? fetch(api + '/live', { credentials: 'include', cache: 'no-store' }) : { status: 401 })
        .then(async response => {
          if (response.status === 401) return { login: true }
          if (!response.ok) throw new Error('unavailable')
          return response.json()
        })
        .then(setStatus, () => setStatus({ unavailable: true }))
    }
    useEffect(check, [])
    useEffect(() => { window.addEventListener('clube:session', check); return () => window.removeEventListener('clube:session', check) }, [])
    return section('ao-vivo', 'Ao vivo para cadastrados',
      status.loading ? 'Consultando seu acesso…' :
      status.login ? 'Entre ou crie uma conta no Clube do Apoiador para assistir.' :
      status.unavailable ? 'A transmissão está indisponível neste momento. Acompanhe os avisos pelo Clube.' :
      status.url ? 'A transmissão está disponível para sua conta.' : 'Sem transmissão no momento.',
      node('div', { className: 'sas-segment' },
        status.url && link('Assistir à transmissão', status.url, 'sas-pill sas-primary'),
        !status.url && clubButton('Entrar ou criar conta'),
        node('button', { className: 'sas-pill', type: 'button', onClick: check }, 'Verificar acesso')))
  }

  return { Navigation, Venues, Merch, Club, Live }
}

export const { Navigation, Venues, Merch, Club, Live } = createSasViews(runtime, react)

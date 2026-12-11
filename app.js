// A data é a do show, quando aparece no cartaz ou na legenda da publicação.
const showPosts = [
  ['prisma.audiovisualofc/reel/DgthWF2okMa', 'Sátira ao vivo na Resenha', 'Resenha Conveniência · Caraguatatuba'],
  ['musico_satiro/p/DgDRLywoZ5Z', 'Sátira ao vivo em Caraguá', 'Caraguatatuba'],
  ['oficialsatira/reel/Df2hIe8Oew0', 'Rock Jam Session', 'Praça de Eventos do Porto Novo · Caraguatatuba', '2026-11-20'],
  ['musico_satiro/reel/Dexxo29R7H3', 'O Preço ao vivo', 'Reel de show'],
  ['musico_satiro/reel/DdWH7P9RX7k', 'Sátira ao vivo', 'Reel de show'],
  ['lanopico_/p/Dce6rnnROOF', 'Sexta com Sátira', 'Lanopico Bar · Maresias', '2026-08-28'],
  ['rockbarcaragua/p/DZFxqVHulCe', 'Sátira no Rock Bar', 'Rock Bar Caraguá · Caraguatatuba', '2026-06-04'],
  ['rockbarcaragua/p/DWzycEijcsg', 'Sátira no Rock Bar', 'Rock Bar Caraguá · Caraguatatuba', '2026-04-11'],
  ['lanopico_/p/DVe2DHvjp_A', 'Sextou com Sátira', 'Lanopico Bar · Maresias', '2026-03-06'],
  ['lincoln.melo01/reel/DVWAbxpjcjRE3Wqgkje9SRmPxzVpV_4SbiWtNU0', 'Senhor do Tempo ao vivo', 'Reel de show', null, 'DVWAbxpjcjR'],
  ['lanopico_/p/DVLtzrtETfV', 'Música boa no Lanopico', 'Lanopico Bar · Maresias', '2026-02-27'],
  ['lanopico_/p/DUgY_rtkQhP', 'Carna lá no Pico', 'Lanopico Bar · Maresias', '2026-02-13'],
  ['lanopico_/p/DT0d154EbkG', 'Programação de verão no Lanopico', 'Lanopico Bar · Maresias', '2026-01-23'],
  ['oficialsatira/reel/DTImglzDV45', 'Primeiro show do ano em Maresias', 'Lanopico Bar · Maresias'],
  ['lanopico_/p/DS59CeFkdut', 'Primeiro domingo do ano no Lanopico', 'Lanopico Bar · Maresias', '2026-01-04'],
  ['oficialsatira/reel/DS_0EYfDN3d', 'Primeiro show do ano', 'Local não informado', '2026-01-01'],
  ['lanopico_/p/DStDBGSEXzi', 'Sátira no Lanopico', 'Lanopico Bar · Maresias', '2025-12-26'],
  ['oficialsatira/reel/DRuJ8PbFCdn', 'Pop rock e reggae nas Toninhas', 'Varanda Espetinhos · Ubatuba'],
  ['lanopico_/p/DRizkw_Ed2P', 'Sátira na sexta do Lanopico', 'Lanopico Bar · Maresias', '2025-11-28'],
  ['lanopico_/p/DRZDk-ngCe4', 'Domingo com Sátira', 'Lanopico Bar · Maresias', '2025-11-23'],
  ['lanopico_/p/DQJrCHqEX5K', 'Sexta de outubro no Lanopico', 'Lanopico Bar · Maresias', '2025-10-24'],
  ['lanopico_/p/DPAUu1QETYH', 'Sexta com Sátira', 'Lanopico Bar · Maresias', '2025-09-26'],
  ['oficialsatira/reel/DOD9NDlgE1C', 'Agenda de fim de semana', 'Lanopico, Quiosque 35 Canoa e Zug Point'],
  ['lanopico_/p/DOJf06rESGJ', 'Sexta com Sátira', 'Lanopico Bar · Maresias', '2025-09-05'],
  ['lanopico_/p/DNpJXbWg7E-', 'Lá no Pico com Sátira', 'Lanopico Bar · Maresias', '2025-08-22'],
  ['lanopico_/p/DNHpEnUNMon', 'Sábado com Sátira', 'Lanopico Bar · Maresias', '2025-08-09'],
  ['lanopico_/p/DMyB_WuOD2m', 'Sexta com Sátira', 'Lanopico Bar · Maresias', '2025-08-01'],
  ['oficialsatira/p/DMgVKrAy_j_', 'Sátira no palco', 'Registro de show'],
  ['lanopico_/p/DMLl6COyLqM', 'Sexta com Sátira', 'Lanopico Bar · Maresias', '2025-07-18'],
  ['lanopico_/p/DHtZUsWu1jp', 'Sátira no Lanopico', 'Lanopico Bar · Maresias', '2025-03-28'],
  ['oficialsatira/p/DFsjAdzsHit', 'Sátira ao vivo', 'Registro de show'],
  ['oficialsatira/p/DBVf1nfOlZp', 'Sátira na adega', 'Registro de show'],
  ['oficialsatira/reel/DArPaQYJR1f', 'Sátira ao vivo na Eco Maranduba', 'Adega Eco Maranduba · Ubatuba', '2024-10-04'],
  ['oficialsatira/reel/C9r99xFuz8q', 'Sátira ao vivo', 'Reel de show'],
  ['oficialsatira/p/C8WI4NLODmo', 'Sátira no Porto Novo', 'Praça de Eventos do Porto Novo · Caraguatatuba'],
  ['oficialsatira/p/C8Oprv1OgaX', 'Sátira em Juquehy', 'Juquehy · São Sebastião'],
  ['oficialsatira/p/C8Q5yGUu4ks', 'Sátira em preto e branco', 'Registro de show'],
  ['sintonize.musica/p/C8HY1b7uQi_', 'Sátira ao vivo', 'Registro de show'],
  ['oficialsatira/reel/C67nRSytipG', 'Cultivo Sensimilla', 'Reel da banda'],
  ['oficialsatira/reel/C6zcLCrO_6h', 'Tudo nos é dado ao vivo', 'Cover de Mato Seco'],
  ['fernandinhogreen/p/C58ZTzOuYmM', 'Amar Elo Villa Gastronômica', 'Shopping Serramar · Caraguatatuba', '2024-04-20'],
  ['oficialsatira/p/C52181YO7rQ', 'Música ao vivo em Martin de Sá', 'Praia de Martin de Sá · Caraguatatuba'],
  ['oficialsatira/p/C1CmuSwO0Py', 'Sátira no palco', 'Registro de show'],
  ['oficialsatira/p/CiepbWmuGy-', 'Sátira ao vivo em Caraguá', 'Caraguatatuba'],
  ['oficialsatira/p/CdpRkN3t1Mw', 'Sátira no Sr. Espetto', 'Sr. Espetto · Caraguatatuba'],
  ['oficialsatira/p/CcnzyS2ux3q', 'Sátira no palco', 'Registro de show'],
  ['oficialsatira/p/CcedC0rt7Pp', 'Sátira no Sr. Espetto', 'Sr. Espetto · Caraguatatuba'],
  ['oficialsatira/p/CcIhRpjuR7t', 'Sátira visto da bateria', 'Registro de show'],
  ['oficialsatira/reel/Cbkrv8VJn3a', 'Sátira no palco', 'Reel de show']
].map(([path, title, place, date, cover = path.split('/').at(-1)]) => ({
  title, place, date, cover, account: path.split('/')[0], reel: path.includes('/reel/'),
  link: `https://www.instagram.com/${path}/`
}));

const agendaList = document.querySelector('#agenda-list');
const grid = document.querySelector('#calendar-grid');
const label = document.querySelector('#calendar-label');
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const events = showPosts.filter(post => post.date);
const eventMap = new Map(events.map(event => [event.date, event]));
const saoPauloDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Sao_Paulo' });

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function dateFromKey(key) {
  return new Date(`${key}T12:00:00`);
}

function nextBookingDate() {
  const tomorrow = dateFromKey(saoPauloDate.format(new Date()));
  tomorrow.setDate(tomorrow.getDate() + 1);
  return localDateKey(tomorrow);
}

const showsGrid = document.querySelector('#shows-grid');
if (showsGrid) {
  showsGrid.innerHTML = showPosts.map(post => `<article class="show-post">
    <a href="${post.link}" target="_blank" rel="noreferrer">
      <img src="media/shows/${post.cover}.webp" loading="lazy" decoding="async" alt="">
      <div class="show-post-info">
        <p>${post.date ? `<time datetime="${post.date}">${dateFormatter.format(dateFromKey(post.date))}</time>` : ''}</p>
        <h4>${escapeHTML(post.title)}</h4>
        <p>${escapeHTML(post.place)}</p>
        <span class="show-post-credit">@${escapeHTML(post.account)} ↗</span>
      </div>
    </a>
  </article>`).join('');
}

if (agendaList) {
  agendaList.innerHTML = events
    .filter(event => event.date.startsWith('2026-'))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(event => `<a class="agenda-item" href="${event.link}" target="_blank" rel="noreferrer">
      <time datetime="${event.date}">${dateFormatter.format(dateFromKey(event.date))}</time>
      <div><h4>${escapeHTML(event.title)}</h4><p>${escapeHTML(event.place)}</p></div>
      <span class="item-status" aria-hidden="true">↗</span>
    </a>`)
    .join('');
}

let calendarDate = dateFromKey(saoPauloDate.format(new Date()));
calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);

function renderCalendar() {
  if (!grid || !label) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const today = saoPauloDate.format(new Date());
  label.textContent = monthFormatter.format(calendarDate).replace(/^./, character => character.toUpperCase());

  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let index = 0; index < firstDay; index++) {
    cells.push('<span class="empty" aria-hidden="true"></span>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const date = new Date(year, month, day);
    const event = eventMap.get(key);
    const currentDay = key === today ? ' aria-current="date"' : '';
    const dayLabel = fullDateFormatter.format(date);
    const number = `<span class="day-number">${day}</span>`;
    if (event) {
      const target = event.link.startsWith('#') ? '' : ' target="_blank" rel="noreferrer"';
      cells.push(`<a class="has-event" href="${event.link}"${target} aria-label="${escapeHTML(dayLabel + ' — ' + event.title + ', ' + event.place)}"${currentDay}>${number}<span class="day-event">Show</span></a>`);
    } else if (key > today) {
      cells.push(`<button type="button" class="bookable" data-show-date="${key}" aria-label="Solicitar show em ${dayLabel}">${number}</button>`);
    } else {
      cells.push(`<span class="calendar-day${key === today ? ' today' : ''}"${currentDay}>${number}</span>`);
    }
  }

  grid.innerHTML = cells.join('');
}

document.querySelector('#calendar-prev')?.addEventListener('click', () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  renderCalendar();
});

document.querySelector('#calendar-next')?.addEventListener('click', () => {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  renderCalendar();
});

renderCalendar();

window.addEventListener('satira:shows', event => {
  for (const show of event.detail) {
    const date = show.starts.slice(0, 10);
    if (!eventMap.has(date)) eventMap.set(date, { title: show.title, place: show.venue, link: '#proximos-shows' });
  }
  renderCalendar();
});

const bookingDialog = document.querySelector('#booking-dialog');
const bookingForm = document.querySelector('#booking-form');
const bookingDate = bookingForm.elements.data;
const bookingDistance = bookingForm.elements.distancia;
const bookingQuote = document.querySelector('#booking-quote');
const bookingMap = document.querySelector('#booking-map');
const cityOrigin = 'Centro, Caraguatatuba - SP';
const bandWhatsApp = '5512992105254';
// Preencher os dois valores aprovados pela banda (em reais) para ativar o cálculo.
const bookingRates = { base: null, porKm: null };
const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const kilometers = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function openBooking(date = '') {
  bookingDate.min = nextBookingDate();
  bookingDate.setCustomValidity('');
  if (date || bookingDate.value < bookingDate.min) bookingDate.value = date;
  bookingDialog.showModal();
}

document.querySelectorAll('[data-contratar]').forEach(link => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openBooking();
  });
});

grid?.addEventListener('click', event => {
  const day = event.target.closest('[data-show-date]');
  if (!day) return;
  if (day.dataset.showDate >= nextBookingDate()) openBooking(day.dataset.showDate);
  else renderCalendar();
});

function updateBookingQuote() {
  const hasRates = Number.isFinite(bookingRates.base) && Number.isFinite(bookingRates.porKm);
  const distance = bookingDistance.valueAsNumber;
  bookingQuote.value = !hasRates ? 'Sob consulta' : bookingDistance.validity.valid && Number.isFinite(distance)
    ? `${reais.format(bookingRates.base + 2 * distance * bookingRates.porKm)} (estimativa)`
    : 'Informe a distância para estimar';
}

bookingDistance.addEventListener('input', updateBookingQuote);
updateBookingQuote();

bookingForm.elements.local.addEventListener('input', () => {
  const params = new URLSearchParams({ api: '1', origin: cityOrigin, travelmode: 'driving' });
  const destination = bookingForm.elements.local.value.trim();
  if (destination) params.set('destination', destination);
  bookingMap.href = `https://www.google.com/maps/dir/?${params}`;
});

bookingForm.addEventListener('input', event => event.target.setCustomValidity?.(''));

bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  const company = bookingForm.elements.empresa;
  const place = bookingForm.elements.local;
  company.setCustomValidity(company.value.trim() ? '' : 'Informe o nome do estabelecimento.');
  place.setCustomValidity(place.value.trim() ? '' : 'Informe o local e o endereço.');
  bookingDate.min = nextBookingDate();
  bookingDate.setCustomValidity(eventMap.has(bookingDate.value) ? 'Já existe um show divulgado para essa data.' : '');
  if (!bookingForm.reportValidity()) return;

  updateBookingQuote();
  const distance = bookingDistance.valueAsNumber;
  const route = Number.isFinite(distance) ? `${kilometers.format(distance)} km de ida / ${kilometers.format(distance * 2)} km ida e volta` : 'A confirmar';
  const message = [
    'Solicitação de show — SÁTIRA',
    `Empresa ou estabelecimento: ${company.value.trim()}`,
    `Local e endereço: ${place.value.trim()}`,
    `Data: ${dateFormatter.format(dateFromKey(bookingDate.value))}`,
    `Hora de início: ${bookingForm.elements.hora.value} (horário de Brasília)`,
    `Distância por estrada a partir de Caraguatatuba: ${route}`,
    `Cachê: ${bookingQuote.value}`,
    '',
    'Aceite: li e aceito o termo em nome do estabelecimento.',
    document.querySelector('#booking-term-text').textContent.trim()
  ].join('\n');
  window.open(`https://wa.me/${bandWhatsApp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function revealHeadings() {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      if (reducedMotion.matches) return;
      target.animate([
        { clipPath: 'inset(0 -0.12em 105% -0.12em)', transform: 'translateY(.25em)' },
        { clipPath: 'inset(-.25em -.12em -.25em -.12em)', transform: 'translateY(0)' }
      ], { duration: 720, delay: target.matches('em') ? 120 : 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  }, { threshold: .2 });
  document.querySelectorAll('[data-reveal], .section-heading h2, .som-card h3').forEach(heading => observer.observe(heading));
}

const liveCard = document.querySelector('.live-card');
const livePhoto = liveCard?.querySelector('.live-photo');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');

liveCard?.addEventListener('pointermove', event => {
  if (!pointer.matches || reducedMotion.matches) return;
  const bounds = liveCard.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  liveCard.style.setProperty('--photo-x', `${x * 10}px`);
  liveCard.style.setProperty('--photo-y', `${y * 12}px`);
});
liveCard?.addEventListener('pointerleave', () => {
  liveCard.style.removeProperty('--photo-x');
  liveCard.style.removeProperty('--photo-y');
});

const dialog = document.querySelector('#live-dialog');
const player = document.querySelector('#live-player');
const original = document.querySelector('#live-original');
const mediaLinks = document.querySelectorAll('[data-media], [data-foto]');
if (dialog?.showModal && player) {
  let returnFocus;
  let opening;
  for (const link of mediaLinks) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (opening || dialog.open) return;
      returnFocus = link;
      const photo = link.hasAttribute('data-foto');
      const title = photo ? link.dataset.foto : link.dataset.media;
      const animate = !reducedMotion.matches && typeof document.startViewTransition === 'function';

      function show() {
        dialog.classList.toggle('foto-dialog', photo);
        dialog.classList.toggle('transicao-css', !animate);
        document.querySelector('#live-dialog-title').textContent = title;
        original.hidden = photo;
        original.href = link.href;
        const content = document.createElement(photo ? 'img' : 'iframe');
        if (photo) {
          content.alt = link.querySelector('img').alt;
          content.src = link.href;
        } else {
          content.title = title;
          content.src = new URL('embed/', link.href).href;
          content.allow = 'fullscreen; encrypted-media; picture-in-picture';
        }
        player.replaceChildren(content);
        dialog.showModal();
      }

      if (animate) {
        document.documentElement.classList.add('satira-transition');
        const transition = document.startViewTransition(show);
        opening = transition;
        function done() {
          opening = undefined;
          document.documentElement.classList.remove('satira-transition');
        }
        transition.finished.then(done, done);
      } else {
        show();
      }
    });
  }
  dialog.addEventListener('close', () => {
    player.replaceChildren();
    returnFocus?.focus({ preventScroll: true });
  });
}

const story = document.querySelector('.som-story');
const chapters = [...document.querySelectorAll('[data-passo]')];
const scenes = [...document.querySelectorAll('[data-cena]')];
const pinMedia = matchMedia('(min-width: 761px) and (min-height: 520px) and (prefers-reduced-motion: no-preference), (max-width: 760px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
let scrollChapter;
let scrollFrame;

function updateScrollEffects() {
  scrollFrame = undefined;
  story?.classList.toggle('is-pinned', pinMedia.matches);
  if (reducedMotion.matches) return;
  if (liveCard) {
    const { top, bottom } = liveCard.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) {
      const pixels = Math.min(10, Math.max(0, (100 - top) * .04));
      livePhoto?.style.setProperty('--photo-scroll', `${pixels}px`);
    }
  }
  if (!pinMedia.matches || !chapters.length) return;
  const activationLine = innerHeight * .65;
  const chapter = chapters.findLast(step => step.getBoundingClientRect().top < activationLine) || chapters[0];
  const id = chapter.dataset.passo;
  if (id === scrollChapter) return;
  scrollChapter = id;
  chapters.forEach(step => step.classList.toggle('is-current', step === chapter));
  scenes.forEach(scene => scene.classList.toggle('is-current', scene.dataset.cena === id));
}

function scheduleScrollEffects() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScrollEffects);
}

revealHeadings();
window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
window.addEventListener('resize', scheduleScrollEffects);
pinMedia.addEventListener('change', scheduleScrollEffects);
scheduleScrollEffects();

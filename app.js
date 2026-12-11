// Only a confirmed show is shown in the calendar. New dates belong here after
// the band publishes them on its official profile.
const events = [
  {
    date: '2026-11-20',
    title: 'Rock Jam Session',
    place: 'Porto Novo · Caraguatatuba',
    status: 'realizado',
    link: 'https://www.instagram.com/oficialsatira/reel/Df2hIe8Oew0/'
  }
];

const agendaList = document.querySelector('#agenda-list');
const grid = document.querySelector('#calendar-grid');
const label = document.querySelector('#calendar-label');
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const eventMap = new Map(events.map(event => [event.date, event]));

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

if (agendaList) {
  agendaList.innerHTML = events
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(event => `<a class="agenda-item" href="${event.link}" target="_blank" rel="noreferrer">
      <time datetime="${event.date}">${dateFormatter.format(new Date(`${event.date}T12:00:00`)).replace('.', '').toUpperCase()}</time>
      <span><h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.place)}</p></span>
      <span class="item-status">${escapeHTML(event.status)}</span>
    </a>`)
    .join('');
}

let calendarDate = new Date();
calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);

function renderCalendar() {
  if (!grid || !label) return;

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const today = localDateKey(new Date());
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
    const classes = [event ? 'has-event' : '', key === today ? 'today' : ''].filter(Boolean).join(' ');
    const eventName = event ? ` — ${event.title}, ${event.status}` : '';
    const eventLabel = event ? `<span class="day-event">${event.status === 'realizado' ? 'show realizado' : 'show confirmado'}</span>` : '';
    cells.push(`<button type="button" class="${classes}" aria-label="${escapeHTML(fullDateFormatter.format(date) + eventName)}"${event ? ` title="${escapeHTML(event.title + ' · ' + event.place)}"` : ''}>
      <span class="day-number">${day}</span>${eventLabel}
    </button>`);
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

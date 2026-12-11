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

const instrumentData = {
  guitar: {
    caption: 'GUITARRA · OBJETO 3D ESTILIZADO',
    label: 'Guitarra elétrica em visualização tridimensional estilizada'
  },
  bass: {
    caption: 'BAIXO · OBJETO 3D ESTILIZADO',
    label: 'Baixo elétrico em visualização tridimensional estilizada'
  },
  drums: {
    caption: 'BATERIA · OBJETO 3D ESTILIZADO',
    label: 'Bateria em visualização tridimensional estilizada'
  }
};

const instrumentCaption = document.querySelector('#instrument-object-caption');
const instrumentViewer = document.querySelector('#instrument-viewer');
const instrumentModels = document.querySelectorAll('[data-instrument-art]');
const instrumentChoices = document.querySelectorAll('.instrument-choice');
const chapters = [...document.querySelectorAll('[data-instrument-step]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let selectedInstrument = 'guitar';
let instrumentTransition;

function chooseInstrument(type) {
  const item = instrumentData[type];
  if (!item) return;
  selectedInstrument = type;

  instrumentModels.forEach(art => {
    art.toggleAttribute('hidden', art.dataset.instrumentArt !== type);
  });
  instrumentChoices.forEach(button => {
    const active = button.dataset.instrument === type;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  chapters.forEach(chapter => chapter.classList.toggle('is-current', chapter.dataset.instrumentStep === type));

  if (instrumentCaption) instrumentCaption.textContent = item.caption;
  if (instrumentViewer) instrumentViewer.setAttribute('aria-label', `${item.label}. Use as setas do teclado ou arraste para girar.`);
}

instrumentChoices.forEach(button => {
  button.addEventListener('click', () => {
    const type = button.dataset.instrument;
    if (type === selectedInstrument && !instrumentTransition) return;
    if (reducedMotion.matches || !document.startViewTransition) {
      chooseInstrument(type);
      return;
    }

    instrumentTransition?.skipTransition();
    document.documentElement.classList.add('instrument-transition');
    const transition = document.startViewTransition(() => chooseInstrument(type));
    instrumentTransition = transition;
    const finish = () => {
      if (instrumentTransition !== transition) return;
      instrumentTransition = undefined;
      document.documentElement.classList.remove('instrument-transition');
    };
    transition.finished.then(finish, finish);
  });
});

if (instrumentViewer) {
  let pointerStartX = 0;
  let pointerStartY = 0;
  let rotationY = 0;
  let rotationX = 0;
  let isPointerDown = false;

  const applyRotation = () => {
    instrumentViewer.style.setProperty('--tilt-x', `${rotationX}deg`);
    instrumentViewer.style.setProperty('--tilt-y', `${rotationY}deg`);
  };

  instrumentViewer.addEventListener('pointerdown', event => {
    if (event.button !== undefined && event.button !== 0) return;
    isPointerDown = true;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    instrumentViewer.classList.add('is-dragging');
    instrumentViewer.setPointerCapture?.(event.pointerId);
  });

  instrumentViewer.addEventListener('pointermove', event => {
    if (!isPointerDown) return;
    const dx = event.clientX - pointerStartX;
    const dy = event.clientY - pointerStartY;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    rotationY = Math.max(-26, Math.min(26, rotationY + dx * 0.42));
    rotationX = Math.max(-14, Math.min(14, rotationX - dy * 0.24));
    applyRotation();
  });

  const finishPointer = () => {
    isPointerDown = false;
    instrumentViewer.classList.remove('is-dragging');
  };
  instrumentViewer.addEventListener('pointerup', finishPointer);
  instrumentViewer.addEventListener('pointercancel', finishPointer);
  instrumentViewer.addEventListener('lostpointercapture', finishPointer);

  instrumentViewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      rotationY = Math.max(-26, Math.min(26, rotationY + (event.key === 'ArrowLeft' ? -6 : 6)));
      applyRotation();
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      rotationX = Math.max(-14, Math.min(14, rotationX + (event.key === 'ArrowUp' ? -4 : 4)));
      applyRotation();
    }
  });
}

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
  document.querySelectorAll('[data-reveal], .section-heading h2').forEach(heading => observer.observe(heading));
}

const liveCard = document.querySelector('.live-card');
const livePhoto = liveCard?.querySelector('.live-photo');
if (liveCard) {
  const dialog = document.querySelector('#live-dialog');
  const player = document.querySelector('#live-player');
  const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  liveCard.addEventListener('pointermove', event => {
    if (!pointer.matches || reducedMotion.matches) return;
    const bounds = liveCard.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    liveCard.style.setProperty('--photo-x', `${x * 10}px`);
    liveCard.style.setProperty('--photo-y', `${y * 12}px`);
  });
  liveCard.addEventListener('pointerleave', () => {
    liveCard.style.removeProperty('--photo-x');
    liveCard.style.removeProperty('--photo-y');
  });

  if (dialog?.showModal && player) {
    liveCard.setAttribute('aria-haspopup', 'dialog');
    liveCard.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const frame = document.createElement('iframe');
      frame.title = 'SÁTIRA ao vivo em Maresias';
      frame.src = new URL('embed/', liveCard.href).href;
      frame.allow = 'fullscreen; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      player.replaceChildren(frame);
      dialog.showModal();
    });
    dialog.addEventListener('close', () => {
      player.replaceChildren();
      liveCard.focus({ preventScroll: true });
    });
  }
}

const pinMedia = window.matchMedia('(min-width: 761px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)');
let scrollChapter = 'guitar';
let scrollFrame;

function updateScrollEffects() {
  scrollFrame = undefined;
  if (reducedMotion.matches) return;

  if (liveCard) {
    const { top, bottom } = liveCard.getBoundingClientRect();
    if (bottom > 0 && top < window.innerHeight) {
      const pixels = Math.min(9, Math.max(0, (100 - top) * .035));
      livePhoto?.style.setProperty('--photo-scroll', `${pixels}px`);
    }
  }

  if (!pinMedia.matches || !chapters.length) return;
  const activationLine = window.innerHeight * .58;
  if (chapters[0].getBoundingClientRect().top > activationLine ||
      chapters.at(-1).getBoundingClientRect().bottom < 0) return;

  const nextIndex = chapters.findIndex(step => step.getBoundingClientRect().top > activationLine);
  const chapter = chapters[nextIndex === -1 ? chapters.length - 1 : nextIndex - 1];
  const type = chapter.dataset.instrumentStep;
  if (type === scrollChapter) return;

  scrollChapter = type;
  if (instrumentTransition) {
    instrumentTransition.skipTransition();
    instrumentTransition.updateCallbackDone.then(() => {
      if (scrollChapter === type) chooseInstrument(type);
    }, () => {});
  } else {
    chooseInstrument(type);
  }
}

function scheduleScrollEffects() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScrollEffects);
}

chooseInstrument('guitar');
revealHeadings();
window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
window.addEventListener('resize', scheduleScrollEffects);
pinMedia.addEventListener('change', scheduleScrollEffects);
scheduleScrollEffects();

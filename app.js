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
    name: 'Guitarra elétrica',
    description: 'Ataque, textura e melodia. A guitarra conduz riffs e solos que atravessam o rock e encontram o balanço do reggae.',
    caption: 'GUITARRA · OBJETO 3D ESTILIZADO',
    label: 'Guitarra elétrica em visualização tridimensional estilizada'
  },
  bass: {
    name: 'Baixo',
    description: 'A linha que segura o groove. Grave redondo e firme para costurar a bateria com as guitarras.',
    caption: 'BAIXO · OBJETO 3D ESTILIZADO',
    label: 'Baixo elétrico em visualização tridimensional estilizada'
  },
  drums: {
    name: 'Bateria',
    description: 'Pulso, dinâmica e virada. A bateria dá corpo ao show e faz o rock e o reggae respirarem juntos.',
    caption: 'BATERIA · OBJETO 3D ESTILIZADO',
    label: 'Bateria em visualização tridimensional estilizada'
  }
};

const instrumentName = document.querySelector('#instrument-name');
const instrumentDescription = document.querySelector('#instrument-description');
const instrumentCaption = document.querySelector('#instrument-object-caption');
const instrumentViewer = document.querySelector('#instrument-viewer');

function chooseInstrument(type) {
  const item = instrumentData[type];
  if (!item) return;

  document.querySelectorAll('[data-instrument-art]').forEach(art => {
    art.hidden = art.dataset.instrumentArt !== type;
  });
  document.querySelectorAll('.instrument-choice').forEach(button => {
    const active = button.dataset.instrument === type;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  if (instrumentName) instrumentName.textContent = item.name;
  if (instrumentDescription) instrumentDescription.textContent = item.description;
  if (instrumentCaption) instrumentCaption.textContent = item.caption;
  if (instrumentViewer) instrumentViewer.setAttribute('aria-label', `${item.label}. Use as setas do teclado ou arraste para girar.`);
}

document.querySelectorAll('.instrument-choice').forEach(button => {
  button.addEventListener('click', () => chooseInstrument(button.dataset.instrument));
});

if (instrumentViewer) {
  let pointerStartX = 0;
  let pointerStartY = 0;
  let rotationY = 0;
  let rotationX = 0;
  let isPointerDown = false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    if (!isPointerDown || reduceMotion) return;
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
    if (reduceMotion) return;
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

window.addEventListener('load', () => window.instgrm?.Embeds?.process?.());

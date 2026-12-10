const events = [
  { date: '2026-11-20', title: 'Rock Jam Session', place: 'Porto Novo · Caraguatatuba', status: 'realizado', link: 'https://www.instagram.com/oficialsatira/reel/Df2hIe8Oew0/' },
  { date: '2026-12-20', title: 'Próximo show', place: 'Data a confirmar no Instagram', status: 'a confirmar', link: 'https://www.instagram.com/oficialsatira/' },
  { date: '2027-01-01', title: 'Agenda aberta', place: 'Litoral Norte · SP', status: 'a confirmar', link: 'https://www.instagram.com/oficialsatira/' }
];

const agendaList = document.querySelector('#agenda-list');
const formatDate = value => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(`${value}T12:00:00`)).replace('.', '').toUpperCase();
agendaList.innerHTML = events.map(event => `<a class="agenda-item" href="${event.link}" target="_blank" rel="noreferrer"><time datetime="${event.date}">${formatDate(event.date)}</time><span><h3>${event.title}</h3><p>${event.place}</p></span><span class="item-status">${event.status}</span></a>`).join('');

let calendarDate = new Date(2026, 11, 1);
const grid = document.querySelector('#calendar-grid');
const label = document.querySelector('#calendar-label');
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const eventMap = new Map(events.map(event => [event.date, event]));
function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  label.textContent = monthFormatter.format(calendarDate).replace(/^./, c => c.toUpperCase());
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push('<button class="empty" tabindex="-1" aria-hidden="true"></button>');
  for (let day = 1; day <= days; day++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const event = eventMap.get(key);
    const isToday = key === '2026-12-10';
    cells.push(`<button class="${event ? 'has-event' : ''} ${isToday ? 'today' : ''}" ${event ? `data-event="${event.title}"` : ''}><span class="day-number">${day}</span>${event ? `<span class="day-event">${event.status === 'realizado' ? 'show realizado' : 'agenda em breve'}</span>` : ''}</button>`);
  }
  grid.innerHTML = cells.join('');
}
document.querySelector('#calendar-prev').addEventListener('click', () => { calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1); renderCalendar(); });
document.querySelector('#calendar-next').addEventListener('click', () => { calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1); renderCalendar(); });
renderCalendar();
window.addEventListener('load', () => window.instgrm?.Embeds?.process?.());


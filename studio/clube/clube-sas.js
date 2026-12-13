import { startAuthentication, startRegistration } from '@simplewebauthn/browser';

const apiOrigin = 'https://api-satira.notquitestock.com.br';
const select = (selector, parent = document) => parent.querySelector(selector);

// Clube do Apoiador no SAS: as janelas são criadas aqui para não depender do React.
const clubeMarkup = `
<dialog class="clube-dialog" id="club-dialog" aria-labelledby="club-dialog-title">
  <div class="clube-bar"><h2 id="club-dialog-title">Clube do Apoiador</h2><form method="dialog"><button class="clube-x" aria-label="Fechar clube">×</button></form></div>
  <p class="clube-message" id="club-message" role="status" hidden></p>
  <div id="club-guest">
    <button class="clube-btn clube-primary" type="button" id="club-login">Entrar com chave de acesso</button>
    <details id="club-join">
      <summary>Criar conta</summary>
      <form id="club-join-form" class="clube-form" method="dialog">
        <label>Nome ou nome da empresa<input name="name" autocomplete="nickname" maxlength="60" minlength="2" required></label>
        <label>CPF ou CNPJ<input name="document" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" required></label>
        <p class="clube-hint">Você vai entrar com uma chave de acesso salva no seu dispositivo, sem senha.</p>
        <details class="clube-privacy"><summary>Privacidade</summary>
          <p>O clube usa o nome e uma impressão criptográfica do CPF ou CNPJ para evitar cadastros duplicados. O número completo é descartado após a validação. Os avisos são opcionais. É possível desativá-los ou apagar a conta e os dados vinculados pelo próprio clube. <a href="https://wa.me/5512991094862" target="_blank" rel="noreferrer">Falar com a equipe</a></p>
        </details>
        <button type="submit" class="clube-btn clube-primary">Criar conta</button>
      </form>
    </details>
  </div>
  <div id="club-member" hidden>
    <p id="club-member-name" class="clube-name"></p>
    <div class="clube-row">
      <button type="button" class="clube-btn" data-clube-open="avisos">Avisos de shows</button>
      <button type="button" class="clube-btn" data-clube-open="beneficios">Descontos</button>
    </div>
    <div class="clube-row clube-small"><button type="button" class="clube-link" id="club-logout">Sair</button><button type="button" class="clube-link" id="club-delete">Excluir conta</button></div>
  </div>
  <div id="club-benefits" hidden>
    <p id="club-benefit-text">Descontos em definição.</p>
    <a class="clube-btn clube-primary" id="club-benefit-link" href="https://wa.me/5512991094862" target="_blank" rel="noreferrer" hidden>Usar meu desconto</a>
    <button type="button" class="clube-btn" data-clube-open="conta" id="club-benefit-login">Entrar no clube</button>
  </div>
</dialog>
<dialog class="clube-dialog" id="alerts-dialog" aria-labelledby="alerts-title">
  <div class="clube-bar"><h2 id="alerts-title">Avisos de shows</h2><form method="dialog"><button class="clube-x" aria-label="Fechar avisos">×</button></form></div>
  <ul class="clube-events" id="alerts-events"></ul>
  <p id="alerts-empty" class="clube-hint">Nenhum show anunciado no momento.</p>
  <p class="clube-message" id="alerts-message" role="status" hidden></p>
  <button class="clube-btn clube-primary" type="button" id="alerts-subscribe">Ativar avisos</button>
</dialog>`;
document.body.insertAdjacentHTML('beforeend', clubeMarkup);
const sessionChanged = () => window.dispatchEvent(new CustomEvent('clube:session', { detail: { member } }));
const accountDialog = select('#club-dialog');
const alertsDialog = select('#alerts-dialog');
const accountMessage = select('#club-message');
const alertsMessage = select('#alerts-message');
const pushButton = select('#alerts-subscribe');
const joinForm = select('#club-join-form');
const bell = null;
const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
let member;
let discount;
let pushKey;
let subscription;
let config = {};
let shows = [];
let returnToAlerts = false;
let accountView = 'conta';

async function api(path, method = 'GET', value) {
  const response = await fetch(apiOrigin + path, {
    method, credentials: 'include', signal: AbortSignal.timeout(12000),
    ...(value !== undefined ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) } : {})
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Clube indisponível.');
  return data;
}

function message(element, text = '') {
  element.textContent = text;
  element.hidden = !text;
}

function renderAccount(view = 'conta') {
  accountView = view;
  const benefits = view === 'beneficios';
  select('#club-dialog-title').textContent = benefits ? 'Descontos' : 'Clube do Apoiador';
  select('#club-guest').hidden = benefits || !!member;
  select('#club-member').hidden = benefits || !member;
  select('#club-benefits').hidden = !benefits;
  select('#club-member-name').textContent = member?.name || '';
  select('#club-benefit-login').hidden = !!member;
  const benefitLink = select('#club-benefit-link');
  select('#club-benefit-text').textContent = member ? discount || 'Descontos em definição.' : 'Entre para consultar.';
  benefitLink.hidden = !member || !discount;
  if (member && discount) {
    const text = `Quero usar meu desconto do Clube do Apoiador (SAS). Meu número de membro é ${member.id}.`;
    benefitLink.href = `https://wa.me/5512991094862?text=${encodeURIComponent(text)}`;
  }
}

function renderPushButton() {
  pushButton.textContent = subscription ? 'Desativar avisos' : member ? 'Ativar avisos' : 'Entrar para receber avisos';
}

async function run(button, element, action) {
  if (button.disabled) return;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  message(element);
  try {
    await action();
  } catch (error) {
    const text = error.name === 'NotAllowedError' ? 'A chave de acesso foi cancelada ou está indisponível.'
      : ['TimeoutError', 'TypeError'].includes(error.name) ? 'Sem conexão com o clube. Tente novamente.' : error.message;
    message(element, text);
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}

let sessionPromise = api('/session').then(session => {
  member = session.member;
  discount = session.discount;
  pushKey = session.pushKey;
  renderAccount(accountView);
  renderPushButton();
}).catch(() => {});

function seeNotices() {
  try { localStorage.setItem('sas-avisos-vistos', JSON.stringify(shows.map(show => show.id))); } catch { /* armazenamento opcional */ }

}

function openClub(view) {
  if (view === 'avisos') {
    if (accountDialog.open) accountDialog.close();
    if (!alertsDialog.open) alertsDialog.showModal();
    seeNotices();
    renderPushButton();
    return;
  }
  if (alertsDialog.open) alertsDialog.close();
  message(accountMessage);
  renderAccount(view);
  if (!accountDialog.open) accountDialog.showModal();
}

document.addEventListener('click', event => {
  const control = event.target.closest?.('[data-clube-open]');
  if (!control) return;
  event.preventDefault();
  openClub(control.dataset.clubeOpen);
});
accountDialog.addEventListener('close', () => { returnToAlerts = false; });

function signedIn(result) {
  member = result.member;
  discount = null;
  joinForm.reset();
  select('#club-join').open = false;
  renderAccount();
  renderPushButton();
  sessionChanged();
  // Atualiza o perfil da inscrição do navegador sem pedir permissão de novo.
  if (subscription) api('/subscription', 'POST', subscription.toJSON()).catch(() => {});
  sessionPromise = api('/session').then(data => {
    pushKey = data.pushKey;
    if (member?.id === data.member?.id) {
      discount = data.discount;
      renderAccount(accountView);
    }
  }).catch(() => {});
  if (returnToAlerts) {
    returnToAlerts = false;
    openClub('avisos');
  } else {
    message(accountMessage, 'Você entrou.');
    select('#club-member [data-clube-open="avisos"]').focus();
  }
}

select('#club-login').addEventListener('click', event => run(event.currentTarget, accountMessage, async () => {
  const { id, options } = await api('/login/options', 'POST', {});
  const credential = await startAuthentication({ optionsJSON: options });
  signedIn(await api('/login/verify', 'POST', { id, credential }));
}));

joinForm.addEventListener('submit', event => {
  event.preventDefault();
  run(event.submitter || select('button[type="submit"]', joinForm), accountMessage, async () => {
    const form = new FormData(joinForm);
    const { id, options } = await api('/join/options', 'POST', { name: form.get('name'), document: form.get('document') });
    const credential = await startRegistration({ optionsJSON: options });
    signedIn(await api('/join/verify', 'POST', { id, credential }));
  });
});

select('#club-logout').addEventListener('click', event => run(event.currentTarget, accountMessage, async () => {
  await api('/session', 'DELETE');
  member = null;
  renderAccount();
  renderPushButton();
  sessionChanged();
  select('#club-login').focus();
}));

select('#club-delete').addEventListener('click', event => run(event.currentTarget, accountMessage, async () => {
  if (!window.confirm('Excluir sua conta e todos os avisos vinculados?')) return;
  const { id, options } = await api('/delete/options', 'POST', {});
  const credential = await startAuthentication({ optionsJSON: options });
  await api('/delete/verify', 'POST', { id, credential });
  if (subscription) await subscription.unsubscribe().catch(() => {});
  subscription = null;
  member = null;
  renderAccount();
  renderPushButton();
  sessionChanged();
  message(accountMessage, 'Conta excluída.');
  select('#club-login').focus();
}));

select('#club-benefit-login').addEventListener('click', () => {
  openClub('conta');
  select('#club-login').focus();
});

const supportsPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const workerReady = supportsPush ? navigator.serviceWorker.register('/assets/clube-sw.js').then(() => navigator.serviceWorker.ready).catch(() => null) : Promise.resolve(null);
workerReady.then(registration => registration?.pushManager.getSubscription()).then(current => {
  subscription = current || null;
  renderPushButton();
}).catch(() => {});

pushButton.addEventListener('click', () => run(pushButton, alertsMessage, async () => {
  if (subscription) {
    const { endpoint } = subscription;
    if (member) await api('/subscription', 'DELETE', { endpoint });
    await subscription.unsubscribe();
    subscription = null;
    renderPushButton();
    message(alertsMessage, 'Avisos desativados.');
    return;
  }
  if (!member) {
    returnToAlerts = true;
    openClub('conta');
    return;
  }
  if (!supportsPush) {
    message(alertsMessage, /iPhone|iPad/.test(navigator.userAgent) ? 'No iPhone ou iPad, adicione o site à tela de início e abra por lá.' : 'Este navegador não oferece avisos neste dispositivo.');
    return;
  }
  if (await Notification.requestPermission() !== 'granted') {
    message(alertsMessage, 'Permita os avisos nas configurações do navegador.');
    return;
  }
  await sessionPromise;
  const registration = await workerReady;
  if (!registration || !pushKey) throw new Error('Avisos temporariamente indisponíveis.');
  const created = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushKey });
  try {
    await api('/subscription', 'POST', created.toJSON());
  } catch (error) {
    await created.unsubscribe().catch(() => {});
    throw error;
  }
  subscription = created;
  renderPushButton();
  message(alertsMessage, 'Avisos ativados neste dispositivo.');
}));

function showItem(show) {
  const item = document.createElement('li');
  const title = document.createElement('span');
  const time = document.createElement('time');
  title.textContent = `${show.title} · ${show.venue}`;
  time.dateTime = show.starts;
  time.textContent = formatter.format(new Date(show.starts));
  item.append(title, time);
  return item;
}

function updateNotices() {
  select('#alerts-events').replaceChildren(...shows.map(showItem));
  select('#alerts-empty').hidden = !!shows.length;
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem('sas-avisos-vistos') || '[]'); } catch { /* armazenamento opcional */ }
  const unread = shows.some(show => !(Array.isArray(seen) && seen.includes(show.id)));
  window.dispatchEvent(new CustomEvent('clube:avisos', { detail: { unread } }));
}

fetch('https://raw.githubusercontent.com/notquitestockoficial-maker/satira-site/main/sas/clube-config.json', { cache: 'no-cache' }).then(response => {
  if (!response.ok) throw new Error();
  return response.json();
}).then(data => {
  config = data;
  shows = (Array.isArray(config.shows) ? config.shows : []).filter(show =>
    typeof show?.title === 'string' && typeof show?.venue === 'string' &&
    typeof show?.starts === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}-03:00$/.test(show.starts) &&
    new Date(show.starts).getTime() > Date.now() && /^[a-z0-9-]{1,48}$/.test(show.id || '')
  ).sort((a, b) => a.starts.localeCompare(b.starts));
  updateNotices();
  window.dispatchEvent(new CustomEvent('clube:shows', { detail: shows }));
  if (config.doacao) {
    try {
      const url = new URL(config.doacao);
      if (url.protocol === 'https:' && !url.username && !url.password && select('#doacao-link')) select('#doacao-link').href = url.href;
    } catch { /* O contato da banda continua disponível. */ }
  }
}).catch(() => {});

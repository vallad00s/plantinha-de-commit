import { plantSvg } from './plant.js';
import { stages } from './stages.js';

const $ = (id) => document.getElementById(id);
let garden;
let busy = false;

function setStatus(message, isError = false) {
  $('status').classList.toggle('error', isError);
  $('status').textContent = message;
}

function gardenUrl(username, format) {
  const params = new URLSearchParams({ username });
  if (format) params.set('format', format);
  return `/api/garden?${params}`;
}

function renderStages(current = -1) {
  $('stages').innerHTML = stages
    .map(
      ({ name, days }, index) => `
    <article class="stage${index === current ? ' current' : ''}"${index === current ? ' aria-current="step"' : ''}>
      <span>0${index + 1}</span>
      ${plantSvg(index)}
      <h3>${name}</h3>
      <small>${days} ${days === 1 ? 'dia' : 'dias'} de cultivo</small>
    </article>
  `,
    )
    .join('');
}
function calendar(days = []) {
  const fragment = document.createDocumentFragment();
  if (days.length) {
    const weekday = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    for (let i = 0; i < weekday; i++) {
      const spacer = document.createElement('span');
      spacer.className = 'cell spacer';
      fragment.append(spacer);
    }
  }
  for (const day of days.length
    ? days
    : Array.from({ length: 365 }, () => ({ count: 0 }))) {
    const cell = document.createElement('span');
    cell.className = 'cell';
    // A intensidade mostra volume, mas cada data só vale um ponto de crescimento.
    cell.dataset.level =
      day.count === 0 ? '0' : day.count < 4 ? '1' : day.count < 10 ? '2' : '3';
    if (day.date)
      cell.title = `${day.date}: ${day.count} contribuições · ${day.count > 0 ? '1 dia cultivado' : 'descanso'}`;
    fragment.append(cell);
  }
  $('activity').replaceChildren(fragment);
}
function render(data) {
  garden = data;
  $('plant').innerHTML = plantSvg(data.stage);
  $('stage-title').textContent = data.stageName;
  $('owner').textContent = `O JARDIM DE @${data.username}`;
  $('message').textContent = data.message;
  $('days').textContent = data.cultivatedDays.toLocaleString('pt-BR');
  $('week').textContent = data.daysThisWeek;
  $('mode').textContent = 'JARDIM CARREGADO';
  const remaining = data.nextStage
    ? data.nextStage.days - data.cultivatedDays
    : 0;
  $('progress-label').textContent = data.nextStage
    ? `Mais ${remaining} ${remaining === 1 ? 'dia' : 'dias'} para ${data.nextStage.name.toLowerCase()}`
    : 'Teu jardim floresceu. O cuidado continua!';
  const minimum = stages[data.stage].days;
  const target = data.nextStage ? data.nextStage.days - minimum : 1;
  const value = data.nextStage ? data.cultivatedDays - minimum : 1;
  $('progress').max = target;
  $('progress').value = value;
  $('progress-value').textContent = data.nextStage
    ? `${value} / ${target}`
    : '✿';
  $('download').disabled = false;
  $('copy').disabled = false;
  $('calendar-label').textContent = 'Últimos 365 dias · UTC';
  $('activity').setAttribute(
    'aria-label',
    `Calendário dos últimos 365 dias de ${data.username}: ${data.activity.filter((day) => day.count > 0).length} dias ativos.`,
  );
  calendar(data.activity);
  renderStages(data.stage);
  history.replaceState(
    null,
    '',
    `?username=${encodeURIComponent(data.username)}`,
  );
}
async function load(username) {
  if (busy) return;
  busy = true;
  $('grow').disabled = true;
  setStatus('Buscando tua atividade no GitHub…');
  $('search').setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(gardenUrl(username), {
      signal: AbortSignal.timeout(60000),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || 'Não foi possível consultar o jardim.');
    render(data);
    setStatus('Pronto, essa é tua plantinha.');
  } catch (error) {
    setStatus(
      error.name === 'TimeoutError'
        ? 'A consulta demorou um pouco. Tenta novamente.'
        : 'Não foi possível carregar a plantinha. ' + error.message,
      true,
    );
  } finally {
    busy = false;
    $('grow').disabled = false;
    $('search').removeAttribute('aria-busy');
  }
}
async function copyReadme() {
  if (!garden) return;
  const image = new URL(gardenUrl(garden.username, 'svg'), location.origin)
    .href;
  const page = `${location.origin}/?username=${encodeURIComponent(garden.username)}`;
  const markdown = `[![Minha Plantinha de Commit](${image})](${page})`;
  try {
    await navigator.clipboard.writeText(markdown);
    setStatus('Markdown copiado. Agora é só colar no README.');
  } catch {
    // Alguns navegadores bloqueiam a área de transferência. Ainda dá para copiar à mão.
    setStatus('Copia o código no campo abaixo e cola no teu README.');
    const input = document.createElement('textarea');
    input.value = markdown;
    input.setAttribute('aria-label', 'Markdown para copiar');
    input.readOnly = true;
    input.rows = 3;
    $('status').append(input);
    input.focus();
    input.select();
  }
}

async function downloadCard() {
  if (!garden) return;
  $('download').disabled = true;
  try {
    const response = await fetch(gardenUrl(garden.username, 'svg'), {
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok)
      throw new Error('Não foi possível baixar o cartão agora.');
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = `plantinha-${garden.username}.svg`;
    link.click();
    // Espera o navegador iniciar o download antes de liberar a URL temporária.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    setStatus('Não foi possível baixar o cartão. Tenta novamente.', true);
  } finally {
    $('download').disabled = false;
  }
}

$('search').addEventListener('submit', (event) => {
  event.preventDefault();
  load($('username').value.trim());
});
$('copy').addEventListener('click', copyReadme);
$('download').addEventListener('click', downloadCard);
$('plant').innerHTML = plantSvg(0);
renderStages();
calendar();
const initial = new URLSearchParams(location.search).get('username');
if (initial) {
  $('username').value = initial;
  load(initial);
}

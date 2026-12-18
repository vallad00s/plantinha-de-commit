import { plantSvg } from './plant.js';
const $ = id => document.getElementById(id);
const stages = ['Semente', 'Broto', 'Muda', 'Primeiros botões', 'Flores abrindo', 'Floração completa'];
const thresholds = [0, 1, 7, 21, 45, 90];
let garden;
let busy = false;

function renderStages(current = -1) {
  $('stages').innerHTML = stages.map((name, index) => `<article class="stage${index === current ? ' current' : ''}"${index === current ? ' aria-current="step"' : ''}><span>0${index + 1}</span>${plantSvg(index)}<h3>${name}</h3><small>${thresholds[index]} ${thresholds[index] === 1 ? 'dia' : 'dias'} de cultivo</small></article>`).join('');
}
function calendar(days = []) {
  const fragment = document.createDocumentFragment();
  if (days.length) {
    const weekday = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    for (let i = 0; i < weekday; i++) { const spacer = document.createElement('span'); spacer.className = 'cell spacer'; fragment.append(spacer); }
  }
  for (const day of days.length ? days : Array.from({ length: 365 }, () => ({ count: 0 }))) {
    const cell = document.createElement('span'); cell.className = 'cell';
    // A intensidade mostra volume, mas cada data só vale um ponto de crescimento.
    cell.dataset.level = day.count === 0 ? '0' : day.count < 4 ? '1' : day.count < 10 ? '2' : '3';
    if (day.date) cell.title = `${day.date}: ${day.count} contribuições · ${day.count > 0 ? '1 dia cultivado' : 'descanso'}`;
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
  $('mode').textContent = 'CULTIVADO COM CUIDADO';
  const remaining = data.nextStage ? data.nextStage.days - data.cultivatedDays : 0;
  $('progress-label').textContent = data.nextStage ? `Mais ${remaining} ${remaining === 1 ? 'dia' : 'dias'} para ${data.nextStage.name.toLowerCase()}` : 'Teu jardim floresceu. O cuidado continua!';
  const minimum = thresholds[data.stage];
  const target = data.nextStage ? data.nextStage.days - minimum : 1;
  const value = data.nextStage ? data.cultivatedDays - minimum : 1;
  $('progress').max = target; $('progress').value = value;
  $('progress-value').textContent = data.nextStage ? `${value} / ${target}` : '✿';
  $('download').disabled = false; $('copy').disabled = false;
  $('calendar-label').textContent = 'Últimos 365 dias · UTC';
  $('activity').setAttribute('aria-label', `Calendário dos últimos 365 dias de ${data.username}: ${data.activity.filter(day => day.count > 0).length} dias ativos.`);
  calendar(data.activity); renderStages(data.stage);
  history.replaceState(null, '', `?username=${encodeURIComponent(data.username)}`);
}
async function load(username) {
  if (busy) return;
  busy = true; $('grow').disabled = true;
  $('status').className = ''; $('status').textContent = 'Buscando teus dias de cultivo no GitHub…';
  $('search').setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(`/api/garden?username=${encodeURIComponent(username)}`, { signal: AbortSignal.timeout(60000) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível consultar o jardim.');
    render(data); $('status').textContent = 'Teu jardim está pronto. Um dia de cada vez.';
  } catch (error) { $('status').className = 'error'; $('status').textContent = error.name === 'TimeoutError' ? 'A consulta demorou um pouco. Tenta novamente.' : error.message || 'Não foi possível conectar ao jardim.'; }
  finally { busy = false; $('grow').disabled = false; $('search').removeAttribute('aria-busy'); }
}
$('search').addEventListener('submit', event => { event.preventDefault(); load($('username').value.trim().replace(/^@/, '')); });
$('copy').addEventListener('click', async () => {
  if (!garden) return;
  const image = `${location.origin}/api/garden?username=${encodeURIComponent(garden.username)}&format=svg`;
  const page = `${location.origin}/?username=${encodeURIComponent(garden.username)}`;
  const markdown = `[![Minha Plantinha de Commit](${image})](${page})`;
  try { await navigator.clipboard.writeText(markdown); $('status').className = ''; $('status').textContent = 'Markdown copiado! Cola no README do teu perfil.'; }
  catch { $('status').textContent = 'Não foi possível copiar automaticamente. Usa o campo abaixo.'; const input = document.createElement('textarea'); input.value = markdown; input.setAttribute('aria-label', 'Markdown para copiar'); input.rows = 3; $('status').append(input); input.select(); }
});
$('download').addEventListener('click', async () => {
  if (!garden) return;
  $('download').disabled = true;
  try {
    const response = await fetch(`/api/garden?username=${encodeURIComponent(garden.username)}&format=svg`);
    if (!response.ok) throw new Error('Não foi possível baixar o cartão agora.');
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a'); link.href = url; link.download = `plantinha-${garden.username}.svg`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) { $('status').className = 'error'; $('status').textContent = error.message; }
  finally { $('download').disabled = false; }
});
$('plant').innerHTML = plantSvg(0);
renderStages(); calendar();
const initial = new URLSearchParams(location.search).get('username');
if (initial) { $('username').value = initial; load(initial); }

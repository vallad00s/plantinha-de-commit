import { plantMarkup } from '../public/plant.js';
export const escapeXml = (value) =>
  String(value).replace(
    /[<>&"']/g,
    (char) =>
      ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&apos;',
      })[char],
  );
export function renderCard(garden) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="360" viewBox="0 0 1000 360" role="img" aria-labelledby="title desc">
  <title id="title">Jardim de ${escapeXml(garden.username)}</title>
  <desc id="desc">${escapeXml(garden.stageName)}. ${garden.cultivatedDays} dias cultivados. Pausas fazem parte do cultivo.</desc>
  <rect width="1000" height="360" rx="20" fill="#101916"/>
  <rect x="1" y="1" width="998" height="358" rx="19" fill="none" stroke="#475a43"/>
  <circle cx="177" cy="177" r="135" fill="#1c2a21"/>
  <g transform="translate(35 4) scale(1.3)" shape-rendering="crispEdges">${plantMarkup(garden.stage)}</g>
  <g font-family="Georgia,serif" fill="#eee8d5">
  <text x="360" y="75" font-family="monospace" font-size="15" fill="#b9c98a">PLANTINHA DE COMMIT / @${escapeXml(garden.username)}</text>
  <text x="360" y="132" font-size="38">Um dia de cada vez.</text>
  <text x="360" y="177" font-size="22" fill="#c5b5ee">Meu jardim está crescendo.</text>
  <text x="360" y="229" font-family="sans-serif" font-size="19">${escapeXml(garden.stageName)} · ${garden.cultivatedDays} dias cultivados</text>
  <text x="360" y="267" font-family="sans-serif" font-size="16" fill="#b2b9a9">${garden.daysThisWeek} dias de atividade nesta semana</text>
  <text x="360" y="318" font-family="monospace" font-size="13" fill="#a5ae9b">Pausas fazem parte do cultivo.</text>
  </g>
  </svg>`;
}

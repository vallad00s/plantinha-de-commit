export const stages = [
  { name: 'Semente', days: 0 },
  { name: 'Broto', days: 1 },
  { name: 'Muda', days: 7 },
  { name: 'Primeiros botões', days: 21 },
  { name: 'Flores abrindo', days: 45 },
  { name: 'Floração completa', days: 90 },
];

export function validUsername(value) {
  return typeof value === 'string' && /^(?!.*--)[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(value);
}

export function summarize(login, calendar, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  // O GitHub identifica dias pelo calendário UTC. Duplicatas nunca dão pontos extras.
  const unique = new Map();
  for (const day of calendar) {
    if (day.date <= today) unique.set(day.date, Math.max(unique.get(day.date) ?? 0, day.contributionCount));
  }
  const days = [...unique].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date, count }));
  const cultivatedDays = days.filter(day => day.count > 0).length;
  const stage = stages.findLastIndex(item => cultivatedDays >= item.days);
  const monday = new Date(`${today}T00:00:00Z`);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  const weekStart = monday.toISOString().slice(0, 10);
  const daysThisWeek = days.filter(day => day.date >= weekStart && day.count > 0).length;
  const yearAgo = new Date(`${today}T00:00:00Z`);
  yearAgo.setUTCDate(yearAgo.getUTCDate() - 364);
  const since = yearAgo.toISOString().slice(0, 10);
  const recent = new Map(days.filter(day => day.date >= since).map(day => [day.date, day.count]));
  const activity = [];
  for (let cursor = new Date(yearAgo); cursor.toISOString().slice(0, 10) <= today; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = cursor.toISOString().slice(0, 10);
    activity.push({ date, count: recent.get(date) ?? 0 });
  }
  return {
    username: login, cultivatedDays, daysThisWeek, stage,
    stageName: stages[stage].name, nextStage: stages[stage + 1] ?? null,
    message: daysThisWeek ? `Tu cultivou teus projetos em ${daysThisWeek} ${daysThisWeek === 1 ? 'dia' : 'dias'} nesta semana. Teu jardim agradece!` : 'Tua plantinha está descansando. Pausas fazem parte do cultivo.',
    activity, updatedAt: now.toISOString(),
    source: 'GitHub contribution calendar', timezone: 'UTC',
  };
}

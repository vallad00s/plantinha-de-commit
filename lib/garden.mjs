import { stages } from '../public/stages.js';

export function validUsername(value) {
  return (
    typeof value === 'string' &&
    /^(?!.*--)[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(value)
  );
}

export function summarize(login, calendar, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  // Uma data pode vir em mais de uma resposta. Ela continua valendo só um dia.
  const countsByDate = new Map();
  for (const day of calendar) {
    if (day.date <= today)
      countsByDate.set(
        day.date,
        Math.max(countsByDate.get(day.date) ?? 0, day.contributionCount),
      );
  }
  const activeDates = [...countsByDate]
    .filter(([, count]) => count > 0)
    .map(([date]) => date);
  const cultivatedDays = activeDates.length;
  const stage = stages.findLastIndex((item) => cultivatedDays >= item.days);
  const monday = new Date(`${today}T00:00:00Z`);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const weekStart = monday.toISOString().slice(0, 10);
  const daysThisWeek = activeDates.filter((date) => date >= weekStart).length;
  const yearAgo = new Date(`${today}T00:00:00Z`);
  yearAgo.setUTCDate(yearAgo.getUTCDate() - 364);
  const activity = [];
  for (
    let cursor = new Date(yearAgo);
    cursor.toISOString().slice(0, 10) <= today;
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  ) {
    const date = cursor.toISOString().slice(0, 10);
    activity.push({ date, count: countsByDate.get(date) ?? 0 });
  }
  return {
    username: login,
    cultivatedDays,
    daysThisWeek,
    stage,
    stageName: stages[stage].name,
    nextStage: stages[stage + 1] ?? null,
    message: daysThisWeek
      ? `Tu cultivou teus projetos em ${daysThisWeek} ${daysThisWeek === 1 ? 'dia' : 'dias'} nesta semana.`
      : 'Tua plantinha está descansando. Pausas fazem parte do cultivo.',
    activity,
    updatedAt: now.toISOString(),
    source: 'GitHub contribution calendar',
    timezone: 'UTC',
  };
}

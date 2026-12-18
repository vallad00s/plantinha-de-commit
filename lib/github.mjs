import { summarize, validUsername } from './garden.mjs';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const cache = new Map();
const pending = new Map();
const CACHE_MS = 60 * 60 * 1000;
const MAX_CACHE = 100;

async function graphql(query, variables) {
  if (!process.env.GITHUB_TOKEN) throw new ApiError(503, 'O jardim precisa de uma configuração no servidor: GITHUB_TOKEN.');
  let response;
  try {
    response = await fetch('https://api.github.com/graphql', {
      method: 'POST', signal: AbortSignal.timeout(12000),
      headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'plantinha-de-commit' },
      body: JSON.stringify({ query, variables }),
    });
  } catch { throw new ApiError(502, 'O GitHub demorou para responder. Tenta novamente daqui a pouco.'); }
  if (!response.ok) throw new ApiError(response.status === 429 || response.status === 403 ? 429 : 502, 'Não foi possível consultar o GitHub agora. Tenta novamente mais tarde.');
  const body = await response.json();
  if (body.errors?.length) {
    if (body.errors.some(error => error.type === 'NOT_FOUND')) throw new ApiError(404, 'Não encontrei esse usuário no GitHub.');
    if (body.errors.some(error => error.type === 'RATE_LIMITED')) throw new ApiError(429, 'O GitHub pediu uma pausa. Tenta novamente mais tarde.');
    throw new ApiError(502, 'O GitHub não conseguiu carregar o calendário completo. Tenta novamente.');
  }
  if (!body.data?.user) throw new ApiError(404, 'Não encontrei esse usuário no GitHub.');
  return body.data.user;
}

async function load(username) {
  const profile = await graphql('query($login:String!){user(login:$login){login contributionsCollection{contributionYears}}}', { login: username });
  const currentYear = new Date().getUTCFullYear();
  const years = [...new Set([...profile.contributionsCollection.contributionYears, currentYear])].filter(year => Number.isInteger(year) && year >= 2005 && year <= currentYear);
  const days = [];
  // Lotes pequenos evitam exceder o limite de complexidade do GraphQL.
  for (let start = 0; start < years.length; start += 4) {
    const selections = years.slice(start, start + 4).map(year => `y${year}:contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${year}-12-31T23:59:59Z"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}`).join(' ');
    const result = await graphql(`query($login:String!){user(login:$login){${selections}}}`, { login: profile.login });
    for (const collection of Object.values(result)) for (const week of collection.contributionCalendar.weeks) days.push(...week.contributionDays);
  }
  return summarize(profile.login, days);
}

export async function getGarden(username) {
  if (!validUsername(username)) throw new ApiError(400, 'Digita um nome de usuário válido do GitHub, sem @ ou URL.');
  const key = username.toLowerCase();
  const existing = cache.get(key);
  if (existing && existing.expires > Date.now()) return existing.value;
  if (pending.has(key)) return pending.get(key);
  if (pending.size >= 8) throw new ApiError(503, 'Tem muita gente regando o jardim. Tenta novamente em alguns segundos.');
  const request = load(username).then(value => {
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(key, { value, expires: Date.now() + CACHE_MS });
    return value;
  }).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

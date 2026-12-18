import { ApiError, getGarden } from '../lib/github.mjs';
import { renderCard } from '../lib/card.mjs';

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      throw new ApiError(405, 'Usa GET ou HEAD para consultar a plantinha.');
    }
    const url = new URL(req.url, 'http://localhost');
    const garden = await getGarden(url.searchParams.get('username'));
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
    const svg = url.searchParams.get('format') === 'svg';
    res.setHeader(
      'Content-Type',
      svg ? 'image/svg+xml; charset=utf-8' : 'application/json; charset=utf-8',
    );
    const body = svg ? renderCard(garden) : JSON.stringify(garden);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    res.statusCode = error.status ?? 500;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      req.method === 'HEAD'
        ? undefined
        : JSON.stringify({
            error: error.status
              ? error.message
              : 'O jardim encontrou um imprevisto. Tenta novamente.',
          }),
    );
  }
}

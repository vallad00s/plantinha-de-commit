import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/garden.mjs';

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    end(body) {
      this.body = body;
    },
  };
}
test('validação, indisponibilidade e método não são armazenados como sucesso', async () => {
  let res = response();
  await handler({ method: 'GET', url: '/api/garden?username=../etc' }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  res = response();
  await handler({ method: 'POST', url: '/api/garden' }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET, HEAD');
  assert.equal(res.headers['Cache-Control'], 'no-store');
  assert.match(JSON.parse(res.body).error, /GET ou HEAD/);
  const token = process.env.GITHUB_TOKEN;
  delete process.env.GITHUB_TOKEN;
  try {
    res = response();
    await handler(
      { method: 'GET', url: '/api/garden?username=missing-config-test' },
      res,
    );
    assert.equal(res.statusCode, 503);
  } finally {
    if (token) process.env.GITHUB_TOKEN = token;
  }
});
test('histórico anual completo, cache e imagem usam os mesmos dados', async () => {
  const originalFetch = globalThis.fetch,
    token = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = 'test-not-a-real-token';
  let calls = 0;
  globalThis.fetch = async (_url, options) => {
    calls++;
    const { query } = JSON.parse(options.body);
    const user = query.includes('contributionYears')
      ? {
          login: 'fixture-garden',
          contributionsCollection: { contributionYears: [2020] },
        }
      : {
          y2020: {
            contributionCalendar: {
              weeks: [
                {
                  contributionDays: [
                    { date: '2020-01-02', contributionCount: 50 },
                  ],
                },
              ],
            },
          },
          [`y${new Date().getUTCFullYear()}`]: {
            contributionCalendar: { weeks: [] },
          },
        };
    return { ok: true, json: async () => ({ data: { user } }) };
  };
  try {
    let res = response();
    await handler(
      { method: 'GET', url: '/api/garden?username=fixture-garden' },
      res,
    );
    assert.equal(res.statusCode, 200);
    assert.equal(JSON.parse(res.body).cultivatedDays, 1);
    assert.equal(calls, 2);
    res = response();
    await handler(
      { method: 'GET', url: '/api/garden?username=fixture-garden&format=svg' },
      res,
    );
    assert.equal(res.headers['Content-Type'], 'image/svg+xml; charset=utf-8');
    assert.match(res.body, /Broto/);
    assert.equal(calls, 2);
    res = response();
    await handler(
      { method: 'HEAD', url: '/api/garden?username=fixture-garden' },
      res,
    );
    assert.equal(res.body, undefined);
  } finally {
    globalThis.fetch = originalFetch;
    if (token) process.env.GITHUB_TOKEN = token;
    else delete process.env.GITHUB_TOKEN;
  }
});

test('uma resposta inválida do GitHub retorna 502 e permite tentar de novo', async () => {
  const originalFetch = globalThis.fetch;
  const token = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = 'test-not-a-real-token';
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return {
      ok: true,
      json: async () => {
        throw new SyntaxError('invalid JSON');
      },
    };
  };

  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = response();
      await handler(
        { method: 'GET', url: '/api/garden?username=invalid-json-test' },
        res,
      );
      assert.equal(res.statusCode, 502);
      assert.equal(res.headers['Cache-Control'], 'no-store');
      assert.match(JSON.parse(res.body).error, /resposta inválida/);
    }
    assert.equal(calls, 2);
  } finally {
    globalThis.fetch = originalFetch;
    if (token) process.env.GITHUB_TOKEN = token;
    else delete process.env.GITHUB_TOKEN;
  }
});

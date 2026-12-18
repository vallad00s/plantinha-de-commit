# 🌱 Plantinha de Commit

Um jardim que cresce contigo. Digita teu usuário do GitHub, cultiva uma hortênsia em pixel art e leva teu jardim para o README.

![Exemplo ilustrativo do cartão da plantinha](public/example.svg)

## O que já funciona

- Página responsiva com busca por usuário, calendário de atividade e mensagens em português.
- API JSON com histórico acumulado de dias ativos.
- Seis estágios: semente, broto, muda, primeiros botões, flores abrindo e floração completa.
- Metas em **0, 1, 7, 21, 45 e 90 dias**. Cada data ativa vale um ponto, independentemente do número de commits.
- Descanso não reduz o crescimento. O cálculo usa todos os anos disponíveis, sem janela móvel para determinar o estágio.
- Cartão SVG independente, download e botão para copiar o Markdown do README.
- Sem dependências de produção. Node.js 22 ou superior.

## Rodar localmente

```sh
git clone https://github.com/vallad00s/plantinha-de-commit.git
cd plantinha-de-commit
cp .env.example .env
```

No PowerShell, o equivalente à última linha é `Copy-Item .env.example .env`.

Configura `GITHUB_TOKEN` no `.env`, apenas no servidor. Prefere um token dedicado com o mínimo de acesso, sem acesso a repositórios privados e sem o escopo `read:user`. Nunca coloca o token em código, URLs, imagens ou variáveis de frontend. O `.env` está ignorado pelo Git.

```sh
npm start
```

Abre **http://localhost:3210**. Sem token, a página abre e a API explica a configuração pendente com HTTP 503. Não há dados fictícios disfarçados de consulta real.

Para usar temporariamente a autenticação do GitHub CLI no PowerShell, sem salvar a credencial em arquivo:

```powershell
$env:GITHUB_TOKEN = gh auth token
npm start
```

O token do CLI pode ter mais acesso que o necessário. Usa um token dedicado de acesso mínimo no ambiente publicado.

## API

```http
GET /api/garden?username=vallad00s
GET /api/garden?username=vallad00s&format=svg
```

A primeira rota retorna `username`, `cultivatedDays`, `daysThisWeek`, `stage`, `stageName`, `nextStage`, `message`, `activity`, `updatedAt`, `source` e `timezone`. A segunda retorna `image/svg+xml`, com o mesmo estágio e contagem. `HEAD` também é suportado.

Erros: **400** nome inválido; **404** usuário inexistente; **405** método inválido; **429** limite do GitHub; **502** falha do GitHub; **503** configuração ausente ou excesso de consultas simultâneas.

Há cache em memória de uma hora, no máximo 100 perfis, agrupamento de consultas simultâneas do mesmo perfil e limite de oito consultas concorrentes por instância. O cache HTTP tem cinco minutos no navegador e uma hora no CDN. Esse limite não substitui proteção contra abuso na hospedagem; ativa limites por IP no provedor se necessário. A primeira consulta de um perfil antigo busca o histórico em lotes de quatro anos.

## Publicar

O código está pronto para Vercel: importa este repositório, seleciona o preset **Other**, deixa o diretório de saída como `public`, configura `GITHUB_TOKEN` como segredo do servidor e publica. Não precisa de comando de build. O `vercel.json` configura a função em `/api/garden`.

**O repositório no GitHub não hospeda a API sozinho.** GitHub Pages não executa o servidor Node. Para usar o cartão dinâmico em um README, primeiro publica a aplicação em uma hospedagem que execute a API.

Depois do deploy, substitui `TEU-DOMINIO`:

```markdown
[![Minha Plantinha de Commit](https://TEU-DOMINIO/api/garden?username=vallad00s&format=svg)](https://TEU-DOMINIO/?username=vallad00s)
```

O botão na página publicada já copia esse código com o domínio e o usuário corretos. O GitHub faz cache de imagens e pode demorar para atualizar o cartão.

## Dados, privacidade e descanso

Usamos a [API GraphQL oficial do GitHub](https://docs.github.com/en/graphql/reference/users), com `contributionYears` e `contributionCalendar`. São dias de contribuições reconhecidas pelo GitHub, incluindo commits, issues, pull requests e revisões, não uma contagem de todos os commits de todos os branches.

O calendário é processado em UTC; a semana começa na segunda-feira. Dados podem demorar para aparecer conforme as regras do GitHub. Os últimos 365 dias aparecem na grade; todo o histórico disponível determina o estágio.

O calendário pode incluir contagens anônimas de contribuições privadas conforme as preferências do perfil e o acesso da credencial. Não consultamos nomes, conteúdos ou URLs de repositórios privados. Para limitar a aplicação à visão pública, configura uma credencial sem acesso privado. Não usamos a contagem como medida de produtividade.

Pausas nunca removem pontos. Exclusões, mudanças de visibilidade e outras correções no histórico do GitHub podem mudar a contagem: esta versão não mantém um banco persistente de conquistas. O cache em memória é descartável e não é um registro de conquistas.

## Verificar

```sh
npm run check
```

Os testes cobrem limite diário, seis metas, calendário UTC, descanso e virada do ano, validação, erros de configuração, cache e exportação SVG. Os testes usam dados controlados e não precisam de token. Uma consulta real ao perfil `vallad00s` e a renderização desktop e móvel também foram verificadas durante a criação.

## Estrutura

```text
api/garden.mjs      Endpoint JSON e SVG, compatível com Vercel
lib/github.mjs      Cliente GraphQL, cache e limites
lib/garden.mjs      Regras de cultivo
lib/card.mjs        Cartão compartilhável
public/            Página, estilos e pixel art SVG original
server.mjs         Servidor local
test/              Testes com node:test
```

Espécies, vasos extras e um jardim por repositório ficam para uma próxima versão.

Licença MIT.

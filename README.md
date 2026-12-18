# Plantinha de Commit 🌱

Uma hortênsia em pixel art que cresce com teus dias de atividade no GitHub.

A ideia é simples: tu coloca teu usuário e o site transforma teu histórico em uma plantinha. Cada dia em que tu contribuiu conta um ponto, seja com um commit ou com cinquenta. Quando tu faz uma pausa, ela descansa também.

![Exemplo do cartão da plantinha](public/example.svg)

## Como ela cresce

| Dias de atividade | Fase              |
| ----------------- | ----------------- |
| 0                 | Semente           |
| 1                 | Broto             |
| 7                 | Muda              |
| 21                | Primeiros botões  |
| 45                | Flores abrindo    |
| 90                | Floração completa |

O crescimento considera todo o histórico disponível. A grade mostra os últimos 365 dias, mas os dias antigos continuam contando para a planta.

Usamos o calendário de contribuições do GitHub, que inclui commits, issues, pull requests e revisões. As datas seguem UTC e a semana começa na segunda-feira. Se o histórico for apagado ou mudar de visibilidade, a contagem pode mudar também.

## Rodar no teu computador

Precisa de Node.js 22 ou superior e de um token do GitHub para consultar a API.

```powershell
git clone https://github.com/vallad00s/plantinha-de-commit.git
cd plantinha-de-commit
Copy-Item .env.example .env
```

No Linux ou macOS, usa `cp .env.example .env` na última linha.

Coloca o token em `GITHUB_TOKEN`, no arquivo `.env`. Usa uma credencial dedicada, com o menor acesso possível. Esse arquivo fica fora do Git e o token fica no servidor.

```sh
npm start
```

Depois, abre [localhost:3210](http://localhost:3210). O site usa HTML, CSS e JavaScript, com um servidor Node sem dependências de produção.

## Colocar no README

O site gera um cartão SVG. Tu pode baixar a imagem e colocar no teu repositório ou copiar o Markdown pelo botão da página.

Para o cartão acompanhar tua atividade, a API precisa estar publicada. O cartão que coloquei no meu perfil, por enquanto, é uma imagem salva.

O projeto tem configuração para Vercel: importa o repositório, escolhe o preset **Other**, usa `public` como diretório de saída, deixa o comando de build vazio e configura `GITHUB_TOKEN` no ambiente do servidor. GitHub Pages sozinho não executa esta API.

Com a aplicação publicada, troca `TEU-DOMINIO` pelo endereço dela:

```markdown
[![Minha Plantinha de Commit](https://TEU-DOMINIO/api/garden?username=vallad00s&format=svg)](https://TEU-DOMINIO/?username=vallad00s)
```

O GitHub faz cache de imagens, então o cartão pode levar um tempo para atualizar.

## API e privacidade

```http
GET /api/garden?username=vallad00s
GET /api/garden?username=vallad00s&format=svg
```

A primeira rota retorna os dados do jardim em JSON. A segunda retorna o cartão. Os campos, erros e limites estão em [docs/api.md](docs/api.md).

A consulta usa a [API GraphQL do GitHub](https://docs.github.com/en/graphql/reference/users). Dependendo das configurações do perfil e do acesso do token, o calendário pode incluir contagens anônimas de atividade privada. A aplicação não consulta nomes nem conteúdos de repositórios privados. Para restringir o acesso, usa um token sem permissão para repositórios privados e sem o escopo `read:user`.

## Mexer no código

```sh
npm ci
npm run check
```

`check` confere a formatação, a sintaxe e os testes. Para rodar só os testes, usa `npm test`. Para formatar os arquivos, `npm run format`.

As regras de crescimento ficam em `lib/garden.mjs`. O site e a API compartilham as metas em `public/stages.js` e os desenhos em `public/plant.js`.

Licença [MIT](LICENSE).

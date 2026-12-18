# API do jardim

## Consultar uma plantinha

```http
GET /api/garden?username=vallad00s
```

O nome deve seguir o formato de usuário do GitHub, sem `@` ou URL.

| Campo            | Conteúdo                                                |
| ---------------- | ------------------------------------------------------- |
| `username`       | Nome retornado pelo GitHub                              |
| `cultivatedDays` | Total de datas com atividade no histórico disponível    |
| `daysThisWeek`   | Dias ativos desde a segunda-feira, em UTC               |
| `stage`          | Índice da fase, de 0 a 5                                |
| `stageName`      | Nome da fase                                            |
| `nextStage`      | Nome e meta em dias da próxima fase; `null` na última   |
| `message`        | Mensagem sobre a semana ou o descanso                   |
| `activity`       | Últimos 365 dias, com `date` e `count` de contribuições |
| `updatedAt`      | Data e hora do cálculo                                  |
| `source`         | `GitHub contribution calendar`                          |
| `timezone`       | `UTC`                                                   |

A quantidade de contribuições em `count` controla a intensidade da grade. Para o crescimento, qualquer quantidade maior que zero vale um único dia.

## Gerar o cartão

```http
GET /api/garden?username=vallad00s&format=svg
```

Retorna `image/svg+xml`, sem scripts ou imagens externas. As duas rotas aceitam `HEAD`.

## Erros

As respostas de erro usam JSON com o campo `error` e não são armazenadas em cache.

| Status | Motivo                              |
| ------ | ----------------------------------- |
| 400    | Nome de usuário inválido            |
| 404    | Usuário não encontrado              |
| 405    | Método diferente de `GET` ou `HEAD` |
| 429    | Consulta ao GitHub limitada         |
| 500    | Erro inesperado na aplicação        |
| 502    | Falha na consulta ao GitHub         |
| 503    | Token ausente ou servidor ocupado   |

Respostas a `HEAD` não têm corpo, inclusive nos erros.

## Cache e limites

O servidor guarda até 100 perfis por uma hora. Pedidos simultâneos para o mesmo perfil compartilham a consulta. Cada instância aceita até oito consultas de perfis diferentes ao mesmo tempo.

O navegador pode guardar a resposta por cinco minutos e o CDN, por uma hora. Esses limites não substituem uma proteção por IP na hospedagem.

O histórico é consultado em lotes de quatro anos. Se algum lote falhar, a API retorna erro em vez de mostrar uma planta calculada com dados incompletos.

Não há banco de conquistas. O estágio é calculado a partir do histórico atual do GitHub, e o cache é descartado quando o processo encerra.

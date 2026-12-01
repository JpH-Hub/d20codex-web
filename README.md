# D20 Codex Web

Repositório separado para o front-end Angular e o BFF Node do D20 Codex. A API Spring Boot e o PostgreSQL permanecem em [JpH-Hub/d20codex](https://github.com/JpH-Hub/d20codex).

## Fluxo

```text
Angular → BFF Node → API Spring → PostgreSQL
                         ↳ API pública de D&D 5e
```

O BFF encaminha `/api/*` do Angular para o Spring e preserva status, erros e cabeçalhos de download. Regras de negócio, persistência e a integração com D&D permanecem no Spring.

## Estrutura

- `frontend/src/app/components/character-list/`: lista e estados de carregamento/erro.
- `frontend/src/app/components/character-form/`: formulário e validação de criação.
- `frontend/src/app/components/equipment-catalog/`: consulta ao catálogo.
- `frontend/src/app/services/`: chamadas HTTP ao BFF.
- `frontend/src/app/models/`: tipos dos dados da API.
- `bff/`: servidor Node que encaminha as requisições ao Spring.

## Estado

A SPEC-05 implementa lista e criação de personagens e consulta de equipamentos. A SPEC-07, aprovada para depois da conclusão da SPEC-05, acrescentará inventário, equipamento e exportação. Não há CD planejado.

## Executar localmente

Instale Node 24 com npm e inicie a API Spring e o PostgreSQL do repositório `d20codex`. Em dois terminais, nesta ordem:

```text
cd bff && npm start
cd frontend && npm ci && npm start
```

Abra `http://localhost:4200`. O Angular encaminha `/api` ao BFF na porta 3000; o BFF usa `http://localhost:8080` para o Spring. Para usar outra URL, defina `SPRING_URL` no processo do BFF.

Testes: `cd bff && npm test`; `cd frontend && npm test -- --watch=false && npm run build`.

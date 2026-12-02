# D20 Codex Web

Repositório do mini app Angular do D20 Codex. A API Spring Boot e o PostgreSQL permanecem em [JpH-Hub/d20codex](https://github.com/JpH-Hub/d20codex).

## Fluxo

```text
Angular → API Spring → PostgreSQL
                  ↳ API pública de D&D 5e
```

O `D20Api` usa `HttpClient` para chamar o Spring diretamente em `http://localhost:8080`. A API permite requisições do Angular em `http://localhost:4200` durante o desenvolvimento. Regras de negócio, persistência e integração com D&D permanecem no Spring.

## Estrutura

- `frontend/src/app/components/character-list/`: lista e estados de carregamento/erro.
- `frontend/src/app/components/character-form/`: formulário e validação de criação.
- `frontend/src/app/components/equipment-catalog/`: consulta ao catálogo.
- `frontend/src/app/services/`: chamadas HTTP à API Spring.
- `frontend/src/app/models/`: tipos dos dados da API.

## Estado

A SPEC-05 implementa lista e criação de personagens e consulta de equipamentos para o PDI. A SPEC-07 precisará ser revisada antes da implementação, pois descreve o contrato antigo de equipamentos e o BFF removido. Não há CD planejado.

## Executar localmente

Instale Node 24 com npm e inicie a API Spring e o PostgreSQL do repositório `d20codex`. No repositório web:

```text
cd frontend && npm ci && npm start
```

Abra `http://localhost:4200`. O navegador chama a API Spring em `http://localhost:8080`; no DevTools, as requisições aparecem com destino à porta 8080. Inicie a versão do Spring que contém `ApiCorsConfig` para aceitar a origem da tela.

Testes: `cd frontend && npm test -- --watch=false && npm run build`.

O [roteiro do PDI](docs/PDI_FLOW.md) explica o fluxo de uma tela e propõe uma pergunta sobre o uso de BFF na Ubots.

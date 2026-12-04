# D20 Codex Web

**Aluno:** João Pedro (JP)

Aplicação Angular para criar fichas de D&D, consultar o catálogo de equipamentos e montar o inventário de cada personagem. A API Spring Boot e o PostgreSQL permanecem em [JpH-Hub/d20codex](https://github.com/JpH-Hub/d20codex).

## Fluxo

```text
Angular → API Spring → PostgreSQL
                  ↳ API pública de D&D 5e
```

O `D20Api` chama o Spring em `http://localhost:8080`. Os seletores de raça e classe usam `fetch()`; os demais fluxos usam `HttpClient`. A API permite requisições do Angular em `http://localhost:4200` durante o desenvolvimento. Regras de negócio, persistência e integração com D&D permanecem no Spring.

## Estrutura

- `frontend/src/app/components/character-list/`: lista e estados de carregamento/erro.
- `frontend/src/app/components/character-form/`: formulário e validação de criação.
- `frontend/src/app/components/equipment-catalog/`: consulta ao catálogo.
- `frontend/src/app/services/`: chamadas HTTP à API Spring.
- `frontend/src/app/models/`: tipos dos dados da API.

## Desenvolvimento Front-end III

API de referência: [D&D 5e SRD API, versão 2014](https://docs.dnd5eapi.co/). O Spring consulta o catálogo público. Por exemplo, `GET /api/dnd/races` chama `GET /api/2014/races` na origem pública.

| Conteúdo | Onde demonstrar |
| --- | --- |
| Objetos literais | Configuração de raça e classe no [formulário](frontend/src/app/components/character-form/character-form.ts). |
| Classe e método | [CatalogOption](frontend/src/app/models/catalog-entry.ts) e seu método `compareByName()`, usado para ordenar as opções. |
| HTML, CSS e eventos | [Template do formulário](frontend/src/app/components/character-form/character-form.html) e [estilos](frontend/src/styles.css). |
| DOM | O [App](frontend/src/app/app.ts) seleciona regiões por referência e muda o foco. O [template do catálogo](frontend/src/app/components/equipment-catalog/equipment-catalog.html) atualiza a lista e insere ou remove detalhes. A [exportação](frontend/src/app/components/character-detail/character-detail.ts) cria um elemento de link para iniciar o download. |
| `fetch()`, `async/await` e tratamento de erros | [D20Api](frontend/src/app/services/d20-api.service.ts) consulta o Spring. O [formulário](frontend/src/app/components/character-form/character-form.ts) usa `try/catch` e aplica os estados de carregamento, vazio e erro aos seletores. |

Escopo da entrega: [SPEC-09](docs/SPEC-09-character-catalog.md).

## Executar localmente

Instale Node 24 com npm e inicie a API Spring e o PostgreSQL do repositório `d20codex`. No repositório web:

```text
cd frontend && npm ci && npm start
```

Abra `http://localhost:4200`. O navegador chama a API Spring em `http://localhost:8080`; no DevTools, as requisições aparecem com destino à porta 8080. Inicie a versão do Spring que contém `ApiCorsConfig` para aceitar a origem da tela.

Testes: `cd frontend && npm test -- --watch=false && npm run build`.

O [roteiro do PDI](docs/PDI_FLOW.md) explica o fluxo de uma tela e propõe uma pergunta sobre o uso de BFF na Ubots.

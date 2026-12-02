# D20 Codex Web

Repositório do aplicativo Angular do D20 Codex. A API Spring Boot e o PostgreSQL permanecem em [JpH-Hub/d20codex](https://github.com/JpH-Hub/d20codex).

## Fluxo

```text
Angular → API Spring → PostgreSQL
                  ↳ API pública de D&D 5e
```

O `D20Api` usa `HttpClient` para chamar o Spring diretamente em `http://localhost:8080`, sem BFF. A API permite requisições do Angular em `http://localhost:4200` e `http://127.0.0.1:4200` durante o desenvolvimento. Regras de negócio, persistência e integração com D&D permanecem no Spring.

## Funcionalidades

- Listar e criar personagens com validação do formulário e mensagens de erro.
- Abrir a ficha de um personagem para consultar nível, atributos e inventário.
- Buscar equipamentos, consultar seus detalhes e adicioná-los ao inventário.
- Alterar a quantidade de um item, equipar ou desequipar e baixar a ficha em JSON.

Depois de uma alteração no inventário, a tela consulta a lista novamente. Assim, uma troca automática de equipamento feita pelo Spring aparece para o usuário.

## Estrutura

- `frontend/src/app/components/character-list/`: lista e estados de carregamento/erro.
- `frontend/src/app/components/character-form/`: formulário e validação de criação.
- `frontend/src/app/components/character-detail/`: ficha, inventário, ações de equipamento e exportação.
- `frontend/src/app/components/equipment-catalog/`: busca, detalhes e inclusão de equipamentos.
- `frontend/src/app/services/`: chamadas HTTP à API Spring.
- `frontend/src/app/models/`: tipos dos dados da API.

## Estado

A SPEC-05 implementou a base do mini app para o PDI. A implementação da SPEC-07 adicionou ficha, inventário e exportação; sua conclusão formal ainda depende da revisão do responsável no repositório da API. Não há CD planejado.

## Executar localmente

Instale Node 24 com npm e inicie a API Spring e o PostgreSQL do repositório `d20codex`. No repositório web:

```text
cd frontend && npm ci && npm start
```

Abra `http://localhost:4200`. O navegador chama a API Spring em `http://localhost:8080`; no DevTools, as requisições aparecem com destino à porta 8080. Para demonstrar o fluxo completo: crie ou abra um personagem, busque um equipamento na ficha, consulte os detalhes, adicione ao inventário, equipe e exporte o JSON.

Testes: `cd frontend && npm test -- --watch=false && npm run build`.

O [roteiro do PDI](docs/PDI_FLOW.md) explica o fluxo de uma tela e propõe uma pergunta sobre o uso de BFF na Ubots.

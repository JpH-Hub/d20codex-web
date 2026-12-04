# SPEC-09 — Raças e classes na criação de personagens

**Status:** implementação autorizada, aguardando revisão da entrega.

## Objetivo

Permitir que a pessoa selecione uma raça e uma classe do catálogo SRD 2014 ao criar uma ficha. Usar esse fluxo para demonstrar os conteúdos de Desenvolvimento Front-end III.

## Contrato

- O navegador usa `fetch()` no `D20Api` para consultar `GET /api/dnd/races` e `GET /api/dnd/classes` do Spring. Cada rota retorna uma lista de objetos com `index` e `name`. O Spring consulta a API pública de D&D.
- O formulário carrega as opções em dois seletores. O método `CatalogOption.compareByName()` ordena as listas por nome. Cada campo informa carregamento, lista vazia e falha. A pessoa pode repetir somente a consulta que falhou.
- A ficha é salva pelo fluxo atual. Os campos `race` e `characterClass` recebem os nomes selecionados. Fichas anteriores mantêm os valores gravados. Bônus raciais, subclasses e progressão ficam para outra etapa.

## Aceite

- Selecionar raça e classe vindas do Spring e salvar a ficha pelo formulário.
- Exibir ambas as listas em ordem alfabética, com “Selecione uma opção” como valor inicial.

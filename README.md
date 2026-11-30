# D20 Codex Web

Repositório separado para o front-end Angular e o BFF Node do D20 Codex. A API Spring Boot e o PostgreSQL permanecem em [JpH-Hub/d20codex](https://github.com/JpH-Hub/d20codex).

## Fluxo planejado

```text
Angular → BFF Node → API Spring → PostgreSQL
                         ↳ API pública de D&D 5e
```

O BFF recebe as chamadas do Angular, consulta a API Spring e adapta respostas ou falhas para a interface quando necessário. Regras de negócio, persistência e a integração com D&D permanecem no Spring.

## Estado

Somente a estrutura inicial do repositório foi criada. A [SPEC-05](https://github.com/JpH-Hub/d20codex/blob/docs/front-bff-separation/docs/specs/SPEC-05-frontend.md) está em revisão; versões, dependências, contratos do BFF e a implementação dependem de sua aprovação. Não há CD planejado por enquanto.

As pastas `frontend/` e `bff/` reservam o lugar dos dois projetos. Leia `AGENTS.md` antes de implementar.

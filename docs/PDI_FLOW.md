# Fluxo do mini app para o PDI

## Da tela à renderização

1. `App.ngOnInit()` chama `loadCharacters()` ao abrir a página e ativa `loadingCharacters`.
2. `D20Api.getCharacters()` envia `GET http://localhost:8080/api/characters` com `HttpClient`.
3. O Spring consulta o PostgreSQL e devolve uma lista de `CharacterResponse` em JSON.
4. O `subscribe` atualiza `characters`, desliga o carregamento e o `CharacterListComponent` renderiza a lista. Se a chamada falhar, a tela mostra erro e oferece nova tentativa.
5. No formulário, `CharacterFormComponent` valida os campos. O evento `ngSubmit` chama `createCharacter()`.
6. `D20Api.createCharacter()` envia `POST http://localhost:8080/api/characters`. Em sucesso, o formulário emite `created`; o `App` adiciona o novo personagem ao estado da lista e a tela atualiza sem recarregar a página. Em erro, o formulário preserva os dados e mostra a mensagem recebida.

O catálogo usa o mesmo `D20Api` para chamar o Spring. Nesse caso, o Spring consulta a API pública de D&D e devolve os dados ao Angular.

## Pergunta para a conversa com o líder técnico

> No D20 Codex, o Angular pode chamar a API Spring diretamente porque o mini app não tem credenciais de servidor nem precisa agregar várias operações. No fluxo de criação de usuário que analisei na Ubots, o BFF guarda credenciais na sessão, adapta o contrato e coordena várias chamadas. Quais critérios vocês usam para decidir quando uma tela deve passar por um BFF e quando pode consumir a API diretamente?

O BFF da Ubots resolve necessidades concretas do produto. O mini app demonstra o caminho direto e permite comparar responsabilidades, sem reproduzir credenciais ou regras internas da empresa.

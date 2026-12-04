# D20 Codex Web

O D20 Codex é uma aplicação web para criar e consultar fichas de personagens de D&D 5e. O catálogo de referência usa o SRD de 2014.

- Crie uma ficha escolhendo raça, classe, nível e atributos.
- Busque personagens pelo nome e abra as fichas salvas.
- Consulte armas, armaduras e escudos por categoria e veja detalhes como dano base e Classe de Armadura.
- Adicione equipamentos ao inventário, equipe itens e veja como eles afetam a defesa do personagem.
- Baixe a ficha e o inventário em um arquivo JSON.

## Como funciona

A interface usa Angular e TypeScript. O navegador chama a [API Spring Boot](https://github.com/JpH-Hub/d20codex), que aplica as regras de negócio, salva as fichas e os inventários no PostgreSQL e consulta a [API pública de D&D 5e](https://docs.dnd5eapi.co/) para obter raças, classes e equipamentos.

```text
Angular → Spring Boot → PostgreSQL
                      ↳ API pública de D&D 5e
```

## Como rodar localmente

Tenha **Git**, **Node.js 24 com npm**, **JDK 21** e **Docker com Compose**. O catálogo precisa de internet para consultar a API pública.

### 1. Inicie o banco e a API

Clone o repositório da API ao lado deste repositório. As instruções completas estão no [README da API](https://github.com/JpH-Hub/d20codex#iniciar-em-outra-máquina).

```bash
git clone https://github.com/JpH-Hub/d20codex.git
cd d20codex
```

No diretório da API, copie `.env.example` para `.env`, defina uma senha local em `DB_PASSWORD` e inicie o PostgreSQL com `docker compose up -d`. Em seguida, carregue a senha no terminal e execute o Spring.

**Linux (Bash)**

```bash
set -a
. ./.env
set +a
bash ./gradlew bootRun
```

**Windows (PowerShell)**

```powershell
$env:DB_PASSWORD = (Get-Content .env -Raw | ConvertFrom-StringData).DB_PASSWORD
.\gradlew.bat bootRun
```

Mantenha a API rodando em [localhost:8080](http://localhost:8080/api/characters). Em um banco novo, a lista de personagens pode aparecer como `[]`.

### 2. Inicie a interface

Em outro terminal, na raiz do repositório `d20codex-web`:

```bash
cd frontend
npm ci
npm start
```

Abra [localhost:4200](http://localhost:4200). A interface espera encontrar a API na porta `8080`.

### Testes e build

No diretório `frontend`:

```bash
npm test -- --watch=false
npm run build
```

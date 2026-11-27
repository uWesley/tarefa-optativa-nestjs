# Tarefa Optativa NestJS — IPPD

Aplicação Full-Stack composta por uma API REST em **NestJS** (Etapa 1) com persistência em arquivos JSON (`tasks.json` e `users.json`) e uma interface web em **HTML, CSS e JavaScript puro (Vanilla JS)** na pasta `frontend/` (Etapa 2).

## Estrutura do Projeto

- `src/` — Backend NestJS:
  - `src/main.ts` — Inicialização do servidor na porta `3000` (`.env`) com `app.enableCors()` habilitado.
  - `src/tasks/` — Módulo CRUD de **Tarefas** (`/tasks`), persistido em `tasks.json`.
  - `src/users/` — Módulo CRUD de **Usuários** (`/users`), persistido em `users.json`.
- `frontend/` — Interface web em Vanilla JS:
  - `frontend/index.html` — Estrutura da página com abas para Tarefas e Usuários.
  - `frontend/style.css` — Estilização limpa e responsiva.
  - `frontend/script.js` — Integração com a API via `fetch()` (`async/await`, `try/catch`) e manipulação do DOM.

## Como Rodar o Backend (NestJS)

1. Instale as dependências (caso ainda não tenha instalado):

```bash
npm install
```

2. Inicie o servidor NestJS:

```bash
# Modo desenvolvimento (watch)
npm run start:dev

# Ou modo padrão
npm run start
```

O servidor ficará disponível em `http://localhost:3000`.

### Endpoints Disponíveis

- **Tarefas (`/tasks`)**: `GET /tasks`, `GET /tasks/:id`, `POST /tasks`, `PUT /tasks/:id`, `PATCH /tasks/:id`, `DELETE /tasks/:id`
- **Usuários (`/users`)**: `GET /users`, `GET /users/:id`, `POST /users`, `PUT /users/:id`, `PATCH /users/:id`, `DELETE /users/:id`

## Como Rodar o FrontEnd

Com o backend em execução na porta `3000`, sirva a pasta `frontend/` com qualquer servidor HTTP estático local:

- **VS Code (Live Server)**: clique com o botão direito em `frontend/index.html` e selecione **Open with Live Server**.
- **Python**:

```bash
python -m http.server 5500 --directory frontend
```

- **Node.js (`serve`)**:

```bash
npx serve frontend -p 5500
```

Depois, abra `http://localhost:5500` (ou a porta exibida pelo seu servidor local) no navegador.

## Testes e Build do Backend

```bash
# Build de produção
npm run build

# Testes unitários
npm run test

# Testes e2e
npm run test:e2e
```

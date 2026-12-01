# DevFlow — Gestão de Projetos e Produtividade

- **Aluno:** Kauã Froehlich
- **Turma:** TDESI V1/2026
- **Unidade Curricular:** Programação de Aplicativos
- **Docente:** Alceu Matteucci Junior

## Sobre o Projeto

O **DevFlow** é uma aplicação web full-stack para gerenciamento de projetos (CRUD completo) integrada a um banco de dados MySQL via API REST em Node.js e Express. A interface conta com validações em tempo real, controle de orçamento com alerta de 80%, alternância entre modo claro e escuro e cronômetro Pomodoro.

## Tecnologias Utilizadas

- **Banco de Dados:** MySQL (`devflow_db`)
- **Back-end:** Node.js, Express, mysql2, CORS
- **Front-end:** HTML5, CSS3, JavaScript (Fetch API) e Phosphor Icons

## Estrutura de Pastas

```text
devflow-recuperacao/
├── backend/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── prints/
│   ├── modo-claro.png
│   └── modo-escuro.png
├── .gitignore
├── database.sql
└── README.md
```

## Como Executar o Projeto

### 1. Importar o Banco de Dados (`database.sql`)

1. Abra o **MySQL Workbench** e conecte-se ao seu servidor MySQL local.
2. Clique em **File → Open SQL Script...** e selecione o arquivo `database.sql` na raiz do repositório.
3. Execute todo o script (ícone de raio) para criar o banco `devflow_db` e a tabela `projetos`.
4. Atualize o painel **Schemas** e confirme que a tabela `projetos` foi criada.

> Caso seu usuário ou senha do MySQL sejam diferentes dos configurados, ajuste os campos `user` e `password` em `backend/server.js`.

### 2. Iniciar o Back-end (API)

No terminal, a partir da pasta raiz do projeto:

```powershell
cd backend
npm install
node server.js
```

O terminal exibirá `Servidor rodando na porta 3000` e `Conectado ao banco devflow_db!`.

### 3. Abrir o Front-end

Com o servidor Node.js rodando, abra o arquivo `frontend/index.html` usando a extensão **Live Server** do VS Code ou abrindo-o diretamente no navegador.

## Rotas da API REST

| Método | Rota | Descrição | Status de Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/projetos` | Lista todos os projetos ordenados por `id` | `200`, `500` |
| `POST` | `/projetos` | Cadastra um novo projeto | `201`, `400`, `409`, `500` |
| `PUT` | `/projetos/:id` | Atualiza um projeto existente pelo `id` | `200`, `400`, `404`, `409`, `500` |
| `DELETE` | `/projetos/:id` | Remove um projeto pelo `id` | `200`, `404`, `500` |

## Detalhes de Funcionamento

- **Código duplicado no MySQL (`ER_DUP_ENTRY`):** A coluna `codigo` tem a restrição `UNIQUE` no banco. Se alguém tentar cadastrar ou editar um projeto usando um código que já existe, o `mysql2` envia o erro com `err.code == 'ER_DUP_ENTRY'` no callback do `db.query`. No `backend/server.js`, esse erro é tratado retornando status `409` em JSON com uma mensagem de aviso, sem derrubar o servidor.
- **Ordem dos parâmetros no `PUT`:** No `UPDATE`, os valores são passados no array `[codigo, titulo, descricao, orcamento, chave_acesso, id]`, seguindo a ordem exata dos `?` da consulta SQL.
- **Limpeza do formulário após editar:** Depois de `formProjeto.reset()`, o campo oculto é zerado com `projetoId.value = ''` e o contador e a força da chave são atualizados manualmente para que o próximo envio crie um projeto novo (`POST`).
- **Listagem sem linhas repetidas:** Antes de montar a tabela, `tbody.innerHTML` é limpo e os botões **Editar** e **Excluir** usam `data-id`.
- **Cálculo de orçamento e alerta de 80%:** Os valores recebidos do banco são convertidos com `Number()` antes de somar. Quando o total alocado chega a 80% do limite (`R$ 4000.00`), a tarja de alerta recebe a classe `visivel` com `classList.add()` e é removida com `classList.remove()` quando fica abaixo disso. Na edição, o orçamento antigo do projeto é somado ao saldo disponível na validação.
- **Chave de acesso e botão Salvar:** O ícone de olho mostra a senha com `mousedown` e oculta com `mouseup` e `mouseleave`. A barra de força verifica o tamanho do maior para o menor (`12+`, `8+` e `4+`). O botão **Salvar** fica ativo apenas entre `1` e `140` caracteres e é bloqueado por 3 segundos após um envio bem-sucedido usando `setTimeout`.
- **Pomodoro e tema:** A alternância de tema usa `document.body.classList.toggle('modo-escuro')`. O cronômetro formata `MM:SS` com `Math.floor()` e `%`, evita iniciar dois `setInterval` ao mesmo tempo e guarda o total de ciclos concluídos fora das funções.

## Capturas de Tela

### Modo Claro
![Modo Claro](prints/modo-claro.png)

### Modo Escuro
![Modo Escuro](prints/modo-escuro.png)

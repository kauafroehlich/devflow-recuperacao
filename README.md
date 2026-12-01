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

## Pontos Críticos Resolvidos

- **Tratamento de código duplicado (`ER_DUP_ENTRY`):** A coluna `codigo` possui restrição `UNIQUE` no MySQL. Quando ocorre tentativa de cadastro ou atualização com código repetido, o `mysql2` retorna `err.code == 'ER_DUP_ENTRY'` no callback do `db.query`. Em `backend/server.js`, a função `tratarErroSql` captura esse código e devolve status `409` em JSON com a mensagem `"Já existe um projeto com este código."`, evitando que o servidor caia.
- **Ordem dos parâmetros no `PUT`:** O `UPDATE` envia o array explícito `[codigo, titulo, descricao, orcamento, chave_acesso, id]` respeitando a ordem exata dos placeholders `?`.
- **Limpeza do `input hidden` após `reset()`:** Em `limparFormulario()`, logo após `formProjeto.reset()`, o campo oculto é limpo com `projetoId.value = ''` e os medidores visuais são atualizados manualmente, pois `reset()` não altera `hidden` nem dispara `input`.
- **Tabela sem duplicação:** `renderizarTabela()` executa `tbody.innerHTML = ''` antes de criar as linhas e usa `data-id` com `querySelectorAll` nos botões de ação.
- **Soma numérica do orçamento e edição:** Os valores `DECIMAL` retornados como texto pelo `mysql2` são convertidos com `Number()` em `calcularTotalAlocado()`. Na edição, `salvarProjeto()` soma o orçamento anterior do projeto sendo editado ao saldo disponível para não bloquear atualizações válidas.
- **Tarja de alerta de 80%:** `atualizarOrcamento()` usa `classList.add('visivel')` quando `total >= LIMITE * 0.8` (`R$ 4000.00`) e `classList.remove('visivel')` caso contrário, sem `toggle()`.
- **Revelador e força da chave de acesso:** O ícone de olho usa `mousedown` para revelar e `mouseup` + `mouseleave` para ocultar; `atualizarForca()` remove as 3 classes e testa do maior para o menor (`>= 12`, `>= 8`, `>= 4`).
- **Botão Salvar com duas regras e anti-spam:** `atualizarBotao()` exige `!aguardando && tamanho >= 1 && tamanho <= 140`. Ao fim do `setTimeout` de 3 segundos, `iniciarAntiSpam()` define `aguardando = false` e chama `atualizarBotao()`.
- **Pomodoro e escopo de ciclos:** As variáveis `relogio` e `ciclos` ficam no escopo global. `iniciarPomodoro()` só inicia `setInterval` se `relogio == null`, e `atualizarVisor()` formata `MM:SS` com `Math.floor()`, `%` e zero à esquerda.

## Capturas de Tela

### Modo Claro
![Modo Claro](prints/modo-claro.png)

### Modo Escuro
![Modo Escuro](prints/modo-escuro.png)

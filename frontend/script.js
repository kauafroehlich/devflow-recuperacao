// 1 - Selecionar os elementos
const formProjeto = document.getElementById('formProjeto');
const projetoId = document.getElementById('projetoId');
const inputCodigo = document.getElementById('codigo');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const inputOrcamento = document.getElementById('orcamento');
const inputChave = document.getElementById('chaveAcesso');
const btnSalvar = document.getElementById('btnSalvar');
const mensagem = document.getElementById('mensagem');
const tbody = document.getElementById('tabelaProjetos');

// 2 - Variaveis de estado
const apiUrl = 'http://localhost:3000/projetos';
let projetos = [];

// 3 - Carregar e renderizar a tabela
async function carregarProjetos() {
    const resposta = await fetch(apiUrl);
    projetos = await resposta.json();
    renderizarTabela();
}

function renderizarTabela() {
    // Limpa o tbody antes de renderizar para nao duplicar linhas
    tbody.innerHTML = '';

    if (projetos.length == 0) {
        const linhaVazia = document.createElement('tr');
        const celula = document.createElement('td');
        celula.setAttribute('colspan', '5');
        celula.innerText = 'Nenhum projeto cadastrado.';
        linhaVazia.appendChild(celula);
        tbody.appendChild(linhaVazia);
        return;
    }

    for (let i = 0; i < projetos.length; i++) {
        const p = projetos[i];
        const tr = document.createElement('tr');

        const tdCodigo = document.createElement('td');
        tdCodigo.innerText = p.codigo;

        const tdTitulo = document.createElement('td');
        tdTitulo.innerText = p.titulo;

        const tdDescricao = document.createElement('td');
        tdDescricao.innerText = p.descricao;

        const tdOrcamento = document.createElement('td');
        tdOrcamento.innerText = 'R$ ' + Number(p.orcamento).toFixed(2);

        const tdAcoes = document.createElement('td');
        const divAcoes = document.createElement('div');
        divAcoes.classList.add('acoes-tabela');

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.classList.add('btn-editar');
        btnEditar.setAttribute('data-id', p.id);
        btnEditar.innerText = 'Editar';

        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.classList.add('btn-excluir');
        btnExcluir.setAttribute('data-id', p.id);
        btnExcluir.innerText = 'Excluir';

        divAcoes.appendChild(btnEditar);
        divAcoes.appendChild(btnExcluir);
        tdAcoes.appendChild(divAcoes);

        tr.appendChild(tdCodigo);
        tr.appendChild(tdTitulo);
        tr.appendChild(tdDescricao);
        tr.appendChild(tdOrcamento);
        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
    }

    document.querySelectorAll('.btn-editar').forEach((botao) => {
        botao.addEventListener('click', () => {
            const id = Number(botao.getAttribute('data-id'));
            prepararEdicao(id);
        });
    });

    document.querySelectorAll('.btn-excluir').forEach((botao) => {
        botao.addEventListener('click', () => {
            const id = Number(botao.getAttribute('data-id'));
            excluirProjeto(id);
        });
    });
}

// 4 - Exibir mensagens na tela
function exibirMensagem(texto, tipo) {
    mensagem.innerText = texto;
    mensagem.classList.remove('erro', 'sucesso');
    if (tipo) {
        mensagem.classList.add(tipo);
    }
}

// 5 - Salvar projeto (POST ou PUT)
async function salvarProjeto(event) {
    event.preventDefault();

    const id = projetoId.value;
    const dados = {
        codigo: inputCodigo.value,
        titulo: inputTitulo.value,
        descricao: inputDescricao.value,
        orcamento: Number(inputOrcamento.value),
        chave_acesso: inputChave.value
    };

    let url = apiUrl;
    let metodo = 'POST';

    if (id != '') {
        url = apiUrl + '/' + id;
        metodo = 'PUT';
    }

    const resposta = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        exibirMensagem(resultado.mensagem, 'erro');
        return;
    }

    exibirMensagem(resultado.mensagem, 'sucesso');
    formProjeto.reset();
    // reset() nao limpa input hidden cujo value foi alterado pelo JS
    projetoId.value = '';
    btnSalvar.innerText = 'Salvar';

    await carregarProjetos();
}

// 6 - Editar e excluir
function prepararEdicao(id) {
    for (let i = 0; i < projetos.length; i++) {
        if (projetos[i].id == id) {
            const p = projetos[i];
            projetoId.value = p.id;
            inputCodigo.value = p.codigo;
            inputTitulo.value = p.titulo;
            inputDescricao.value = p.descricao;
            inputOrcamento.value = p.orcamento;
            inputChave.value = p.chave_acesso;
            btnSalvar.innerText = 'Atualizar';
            exibirMensagem('', '');
            return;
        }
    }
}

async function excluirProjeto(id) {
    if (!confirm('Deseja realmente excluir este projeto?')) {
        return;
    }

    const resposta = await fetch(apiUrl + '/' + id, {
        method: 'DELETE'
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        exibirMensagem(resultado.mensagem, 'erro');
        return;
    }

    if (projetoId.value == id) {
        formProjeto.reset();
        projetoId.value = '';
        btnSalvar.innerText = 'Salvar';
    }

    exibirMensagem(resultado.mensagem, 'sucesso');
    await carregarProjetos();
}

// 7 - Eventos e inicializacao
formProjeto.addEventListener('submit', salvarProjeto);

document.addEventListener('DOMContentLoaded', () => {
    carregarProjetos();
});

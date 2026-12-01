// 1 - Selecionar os elementos
const formProjeto = document.getElementById('formProjeto');
const projetoId = document.getElementById('projetoId');
const inputCodigo = document.getElementById('codigo');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const contador = document.getElementById('contador');
const inputOrcamento = document.getElementById('orcamento');
const inputChave = document.getElementById('chaveAcesso');
const btnOlho = document.getElementById('btnOlho');
const iconeOlho = document.getElementById('iconeOlho');
const barraForca = document.getElementById('barraForca');
const textoForca = document.getElementById('textoForca');
const btnSalvar = document.getElementById('btnSalvar');
const mensagem = document.getElementById('mensagem');
const tbody = document.getElementById('tabelaProjetos');

// 2 - Variaveis de estado
const apiUrl = 'http://localhost:3000/projetos';
let projetos = [];
let aguardando = false;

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

// 4 - Exibir mensagens e limpar formulario
function exibirMensagem(texto, tipo) {
    mensagem.innerText = texto;
    mensagem.classList.remove('erro', 'sucesso');
    if (tipo) {
        mensagem.classList.add(tipo);
    }
}

function limparFormulario() {
    formProjeto.reset();
    // reset() nao limpa input hidden nem dispara o evento input
    projetoId.value = '';
    btnSalvar.innerText = 'Salvar';
    atualizarContador();
    atualizarForca();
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
    limparFormulario();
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
            atualizarContador();
            atualizarForca();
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
        limparFormulario();
    }

    exibirMensagem(resultado.mensagem, 'sucesso');
    await carregarProjetos();
}

// 7 - Contador de caracteres e controle do botao
function atualizarContador() {
    const tamanho = inputDescricao.value.length;
    const restantes = 140 - tamanho;
    contador.innerText = restantes + ' caracteres restantes';

    if (restantes < 0) {
        contador.classList.add('erro-texto');
    } else {
        contador.classList.remove('erro-texto');
    }

    atualizarBotao();
}

function atualizarBotao() {
    const tamanho = inputDescricao.value.length;
    if (!aguardando && tamanho >= 1 && tamanho <= 140) {
        btnSalvar.disabled = false;
    } else {
        btnSalvar.disabled = true;
    }
}

// 8 - Revelador e forca da chave de acesso
function mostrarChave() {
    inputChave.type = 'text';
    iconeOlho.classList.remove('ph-eye-slash');
    iconeOlho.classList.add('ph-eye');
}

function ocultarChave() {
    inputChave.type = 'password';
    iconeOlho.classList.remove('ph-eye');
    iconeOlho.classList.add('ph-eye-slash');
}

function atualizarForca() {
    const tam = inputChave.value.length;
    barraForca.classList.remove('fraca', 'media', 'forte');

    if (tam >= 12) {
        barraForca.classList.add('forte');
        textoForca.innerText = 'Força da chave: Forte';
    } else if (tam >= 8) {
        barraForca.classList.add('media');
        textoForca.innerText = 'Força da chave: Média';
    } else if (tam >= 4) {
        barraForca.classList.add('fraca');
        textoForca.innerText = 'Força da chave: Fraca';
    } else {
        textoForca.innerText = 'Força da chave: --';
    }
}

// 9 - Eventos e inicializacao
formProjeto.addEventListener('submit', salvarProjeto);
inputDescricao.addEventListener('input', atualizarContador);
inputChave.addEventListener('input', atualizarForca);
btnOlho.addEventListener('mousedown', mostrarChave);
btnOlho.addEventListener('mouseup', ocultarChave);
btnOlho.addEventListener('mouseleave', ocultarChave);

document.addEventListener('DOMContentLoaded', () => {
    atualizarContador();
    atualizarForca();
    carregarProjetos();
});

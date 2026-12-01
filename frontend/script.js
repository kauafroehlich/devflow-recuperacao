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
const totalAlocado = document.getElementById('totalAlocado');
const saldoDisponivel = document.getElementById('saldoDisponivel');
const alertaOrcamento = document.getElementById('alertaOrcamento');
const btnTema = document.getElementById('btnTema');
const visorPomodoro = document.getElementById('visorPomodoro');
const botoesTempo = document.querySelectorAll('.btn-tempo');
const btnIniciar = document.getElementById('btnIniciar');
const btnPausar = document.getElementById('btnPausar');
const btnReiniciar = document.getElementById('btnReiniciar');
const textoCiclos = document.getElementById('textoCiclos');

// 2 - Variaveis de estado
const apiUrl = 'http://localhost:3000/projetos';
const LIMITE = 5000;
let projetos = [];
let aguardando = false;
let escuro = false;
let relogio = null;
let tempoInicial = 1500;
let tempo = 1500;
let ciclos = 0;

// 3 - Carregar e renderizar a tabela
async function carregarProjetos() {
    const resposta = await fetch(apiUrl);
    projetos = await resposta.json();
    renderizarTabela();
    atualizarOrcamento();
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

// 4 - Controle de orcamento e alerta condicional
function calcularTotalAlocado() {
    let total = 0;
    for (let i = 0; i < projetos.length; i++) {
        // Converte DECIMAL (string) para numero antes de somar
        total += Number(projetos[i].orcamento);
    }
    return total;
}

function atualizarOrcamento() {
    const total = calcularTotalAlocado();
    const saldo = LIMITE - total;

    totalAlocado.innerText = 'R$ ' + total.toFixed(2);
    saldoDisponivel.innerText = 'R$ ' + saldo.toFixed(2);

    // Usa add/remove (nunca toggle) para manter visivel acima de 80%
    if (total >= LIMITE * 0.8) {
        alertaOrcamento.classList.add('visivel');
    } else {
        alertaOrcamento.classList.remove('visivel');
    }
}

// 5 - Mensagens, limpeza de formulario e anti-spam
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
    if (!aguardando) {
        btnSalvar.innerText = 'Salvar';
    }
    atualizarContador();
    atualizarForca();
}

function iniciarAntiSpam() {
    aguardando = true;
    btnSalvar.innerText = 'Aguarde 3s...';
    atualizarBotao();

    setTimeout(() => {
        aguardando = false;
        btnSalvar.innerText = projetoId.value != '' ? 'Atualizar' : 'Salvar';
        atualizarBotao();
    }, 3000);
}

// 6 - Salvar projeto (POST ou PUT)
async function salvarProjeto(event) {
    event.preventDefault();

    const id = projetoId.value;
    const valorOrcamento = Number(inputOrcamento.value);

    if (isNaN(valorOrcamento) || valorOrcamento <= 0) {
        exibirMensagem('O orçamento deve ser maior que zero.', 'erro');
        return;
    }

    let saldoParaValidacao = LIMITE - calcularTotalAlocado();
    if (id != '') {
        // Na edicao, soma o valor antigo do proprio projeto ao saldo disponivel
        for (let i = 0; i < projetos.length; i++) {
            if (projetos[i].id == id) {
                saldoParaValidacao += Number(projetos[i].orcamento);
            }
        }
    }

    if (valorOrcamento > saldoParaValidacao) {
        exibirMensagem('Orçamento ultrapassa o saldo disponível (R$ ' + saldoParaValidacao.toFixed(2) + ').', 'erro');
        return;
    }

    const dados = {
        codigo: inputCodigo.value,
        titulo: inputTitulo.value,
        descricao: inputDescricao.value,
        orcamento: valorOrcamento,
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
    iniciarAntiSpam();
    await carregarProjetos();
}

// 7 - Editar e excluir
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
            if (!aguardando) {
                btnSalvar.innerText = 'Atualizar';
            }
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

// 8 - Contador de caracteres e controle do botao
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

// 9 - Revelador e forca da chave de acesso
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

// 10 - Alternancia de tema
function alternarTema() {
    escuro = !escuro;
    document.body.classList.toggle('modo-escuro');
    btnTema.innerText = escuro ? 'Voltar ao Claro' : 'Ativar Escuro';
}

// 11 - Cronometro Pomodoro e ciclos
function atualizarVisor() {
    const minutos = Math.floor(tempo / 60);
    const segundos = tempo % 60;
    const minTexto = minutos < 10 ? '0' + minutos : minutos;
    const segTexto = segundos < 10 ? '0' + segundos : segundos;
    visorPomodoro.innerText = minTexto + ':' + segTexto;
}

function iniciarPomodoro() {
    // Impede criar multiplos setInterval se ja houver um ativo
    if (relogio != null || tempo <= 0) {
        return;
    }

    relogio = setInterval(() => {
        tempo = tempo - 1;

        if (tempo <= 0) {
            clearInterval(relogio);
            relogio = null;
            tempo = 0;
            visorPomodoro.innerText = 'Ciclo concluído!';
            ciclos = ciclos + 1;
            textoCiclos.innerText = 'Ciclos concluídos: ' + ciclos;
            return;
        }

        atualizarVisor();
    }, 1000);
}

function pausarPomodoro() {
    clearInterval(relogio);
    relogio = null;
}

function reiniciarPomodoro() {
    clearInterval(relogio);
    relogio = null;
    tempo = tempoInicial;
    atualizarVisor();
}

// 12 - Eventos e inicializacao
formProjeto.addEventListener('submit', salvarProjeto);
inputDescricao.addEventListener('input', atualizarContador);
inputChave.addEventListener('input', atualizarForca);
btnOlho.addEventListener('mousedown', mostrarChave);
btnOlho.addEventListener('mouseup', ocultarChave);
btnOlho.addEventListener('mouseleave', ocultarChave);
btnTema.addEventListener('click', alternarTema);
btnIniciar.addEventListener('click', iniciarPomodoro);
btnPausar.addEventListener('click', pausarPomodoro);
btnReiniciar.addEventListener('click', reiniciarPomodoro);

botoesTempo.forEach((botao) => {
    botao.addEventListener('click', () => {
        pausarPomodoro();
        tempoInicial = Number(botao.getAttribute('data-segundos'));
        tempo = tempoInicial;
        atualizarVisor();
    });
});

document.addEventListener('DOMContentLoaded', () => {
    atualizarContador();
    atualizarForca();
    atualizarVisor();
    carregarProjetos();
});

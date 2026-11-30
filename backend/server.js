const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// conexao com o banco de dados devflow_db
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'kaua',
    database: 'devflow_db'
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar no MySQL:', err);
        return;
    }
    console.log('Conectado ao banco devflow_db!');
});

function camposInvalidos(body) {
    return !body.codigo || !body.titulo || !body.descricao ||
        body.orcamento === undefined || body.orcamento === null ||
        body.orcamento === '' || !body.chave_acesso;
}

function tratarErroSql(err, res, mensagemPadrao) {
    if (err.code == 'ER_DUP_ENTRY') {
        return res.status(409).json({ mensagem: 'Já existe um projeto com este código.' });
    }
    console.error(err);
    return res.status(500).json({ mensagem: mensagemPadrao });
}

// Lista todos os projetos
app.get('/projetos', (req, res) => {
    const q = 'SELECT * FROM projetos ORDER BY id';

    db.query(q, (err, data) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensagem: 'Erro ao listar projetos.' });
        }
        return res.status(200).json(data);
    });
});

// Cadastra um novo projeto
app.post('/projetos', (req, res) => {
    if (camposInvalidos(req.body)) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' });
    }

    const q = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
    const valores = [
        req.body.codigo,
        req.body.titulo,
        req.body.descricao,
        req.body.orcamento,
        req.body.chave_acesso
    ];

    db.query(q, valores, (err, data) => {
        if (err) {
            return tratarErroSql(err, res, 'Erro ao cadastrar projeto.');
        }
        return res.status(201).json({ mensagem: 'Projeto cadastrado com sucesso!', id: data.insertId });
    });
});

// Atualiza um projeto existente
app.put('/projetos/:id', (req, res) => {
    if (camposInvalidos(req.body)) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' });
    }

    const id = req.params.id;
    const codigo = req.body.codigo;
    const titulo = req.body.titulo;
    const descricao = req.body.descricao;
    const orcamento = req.body.orcamento;
    const chave_acesso = req.body.chave_acesso;

    const q = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
    const valores = [codigo, titulo, descricao, orcamento, chave_acesso, id];

    db.query(q, valores, (err, data) => {
        if (err) {
            return tratarErroSql(err, res, 'Erro ao atualizar projeto.');
        }
        if (data.affectedRows == 0) {
            return res.status(404).json({ mensagem: 'Projeto não encontrado.' });
        }
        return res.status(200).json({ mensagem: 'Projeto atualizado com sucesso!' });
    });
});

// Remove um projeto pelo id
app.delete('/projetos/:id', (req, res) => {
    const id = req.params.id;
    const q = 'DELETE FROM projetos WHERE id = ?';

    db.query(q, [id], (err, data) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ mensagem: 'Erro ao excluir projeto.' });
        }
        if (data.affectedRows == 0) {
            return res.status(404).json({ mensagem: 'Projeto não encontrado.' });
        }
        return res.status(200).json({ mensagem: 'Projeto excluído com sucesso!' });
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});

// PARA INICIAR O SERVIDOR EXECUTE NO TERMINAL DA PASTA BACKEND O COMANDO node server.js

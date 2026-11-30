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

// lista todos os projetos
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

// cadastra um novo projeto
app.post('/projetos', (req, res) => {
    const codigo = req.body.codigo;
    const titulo = req.body.titulo;
    const descricao = req.body.descricao;
    const orcamento = req.body.orcamento;
    const chave_acesso = req.body.chave_acesso;

    if (!codigo || !titulo || !descricao || orcamento === undefined || orcamento === null || orcamento === '' || !chave_acesso) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' });
    }

    const q = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
    const valores = [codigo, titulo, descricao, orcamento, chave_acesso];

    db.query(q, valores, (err, data) => {
        if (err) {
            if (err.code == 'ER_DUP_ENTRY') {
                return res.status(409).json({ mensagem: 'Já existe um projeto com este código.' });
            }
            console.error(err);
            return res.status(500).json({ mensagem: 'Erro ao cadastrar projeto.' });
        }
        return res.status(201).json({ mensagem: 'Projeto cadastrado com sucesso!', id: data.insertId });
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});

// PARA INICIAR O SERVIDOR EXECUTE NO TERMINAL DA PASTA BACKEND O COMANDO node server.js

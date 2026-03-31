const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const playlistRoutes = require('./routes/playlistRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Habilitando o uso do CORS para permitir requisições de diferentes origens
app.use(cors());

// Parseando o corpo das requisições como JSON
app.use(bodyParser.json());

// Servindo arquivos estáticos do diretório 'public'
app.use(express.static(path.join(__dirname, './public')));

// Roteamento para as rotas relacionadas à playlist
app.use('/playlist', playlistRoutes);

// Iniciando o servidor na porta especificada
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

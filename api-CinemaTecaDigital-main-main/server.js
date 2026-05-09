require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const playlistRoutes = require('./routes/playlistRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Performance: Compactação Gzip
app.use(compression());

// Segurança: Adiciona headers HTTP para proteger a aplicação
app.use(helmet({
    contentSecurityPolicy: false, // Desabilitado para facilitar o carregamento de recursos externos se necessário
}));

// Logging: Registra as requisições no console
app.use(morgan('dev'));

// Habilitando o uso do CORS
app.use(cors());

// Parseando o corpo das requisições como JSON (usando o nativo do Express)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servindo arquivos estáticos do Frontend
app.use(express.static(path.join(__dirname, '../CinemaTecaDigital-main-main')));

// Servindo arquivos estáticos da API (playlists M3U)
app.use('/m3u', express.static(path.join(__dirname, 'public')));

// Roteamento
app.use('/playlist', playlistRoutes);

// Tratamento de erro 404
app.use((req, res) => {
    res.status(404).json({ error: "Rota não encontrada." });
});

// Tratamento de erros globais
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Ocorreu um erro interno no servidor." });
});

// Iniciando o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

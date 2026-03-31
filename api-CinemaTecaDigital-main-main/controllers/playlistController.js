const path = require('path');
const fs = require('fs');
const PLAYLIST_FILE_PATH = path.join(__dirname, '../public');
const playlist = require('../playlist.json');

// Retorna todas as playlists
exports.getAll = (req, res) => {
    res.json(playlist);
};

// Adiciona uma nova playlist
exports.addNew = (req, res) => {
    const newItem = req.body;
    if (!newItem || !newItem.name || !newItem.file) {
        return res.status(400).json({ error: "Dados inválidos para adicionar à lista." });
    }
    playlist.push(newItem);
    fs.writeFile(path.join(__dirname, '../playlist.json'), JSON.stringify(playlist, null, 2), (err) => {
        if (err) {
            console.error("Erro ao salvar a lista de reprodução:", err);
            return res.status(500).json({ error: "Erro ao salvar a lista de reprodução." });
        }
        res.json({ message: "Item adicionado à lista M3U!", playlist });
    });
};

// Retorna uma playlist pelo nome
exports.getByName = (req, res) => {
    const name = req.params.name;
    const channel = playlist.find(item => item.name === name);
    if (channel) {
        res.json(channel);
    } else {
        res.status(404).json({ error: "Canal não encontrado na lista!" });
    }
};

// Retorna uma playlist por um identificador único (nome)
exports.getPlaylist = (req, res) => {
    const name = req.params.name;
    const channel = playlist.find(item => item.name === name);
    if (channel) {
        const filename = channel.file;
        const filePath = path.join(PLAYLIST_FILE_PATH, filename);
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                console.error(`Erro ao ler o arquivo M3U local: [Error: ${err.code}]`, err);
                if (err.code === 'ENOENT') {
                    return res.status(404).json({ error: "Arquivo M3U não encontrado." });
                }
                return res.status(500).json({ error: "Erro ao ler o arquivo M3U local." });
            } else {
                res.send(data);
            }
        });
    } else {
        res.status(404).json({ error: `Playlist '${name}' não encontrada na lista!` });
    }
};

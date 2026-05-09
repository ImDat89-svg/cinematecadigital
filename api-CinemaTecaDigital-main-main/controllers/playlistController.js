const path = require('path');
const fs = require('fs').promises;
const PLAYLIST_FILE_PATH = path.join(__dirname, '../public');
const PLAYLIST_JSON_PATH = path.join(__dirname, '../playlist.json');

// Carrega a playlist do arquivo JSON
const getPlaylistData = async () => {
    try {
        const data = await fs.readFile(PLAYLIST_JSON_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Erro ao ler playlist.json:", error);
        return [];
    }
};

// Retorna todas as playlists
exports.getAll = async (req, res) => {
    try {
        const playlist = await getPlaylistData();
        res.json(playlist);
    } catch (error) {
        res.status(500).json({ error: "Erro ao obter playlists." });
    }
};

// Adiciona uma nova playlist
exports.addNew = async (req, res) => {
    try {
        const newItem = req.body;
        if (!newItem || !newItem.name || !newItem.file) {
            return res.status(400).json({ error: "Dados inválidos. 'name' e 'file' são obrigatórios." });
        }

        const playlist = await getPlaylistData();
        playlist.push(newItem);

        await fs.writeFile(PLAYLIST_JSON_PATH, JSON.stringify(playlist, null, 2));
        res.json({ message: "Item adicionado com sucesso!", playlist });
    } catch (error) {
        console.error("Erro ao salvar a lista de reprodução:", error);
        res.status(500).json({ error: "Erro ao salvar a lista de reprodução." });
    }
};

// Retorna uma playlist pelo nome
exports.getByName = async (req, res) => {
    try {
        const { name } = req.params;
        const playlist = await getPlaylistData();
        const channel = playlist.find(item => item.name === name);

        if (channel) {
            res.json(channel);
        } else {
            res.status(404).json({ error: "Playlist não encontrada." });
        }
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar playlist." });
    }
};

// Retorna o conteúdo do arquivo M3U da playlist
exports.getPlaylist = async (req, res) => {
    try {
        const { name } = req.params;
        const playlist = await getPlaylistData();
        const channel = playlist.find(item => item.name === name);

        if (channel) {
            const filePath = path.join(PLAYLIST_FILE_PATH, channel.file);
            const data = await fs.readFile(filePath, 'utf8');
            res.send(data);
        } else {
            res.status(404).json({ error: `Playlist '${name}' não encontrada.` });
        }
    } catch (error) {
        console.error(`Erro ao ler o arquivo M3U:`, error);
        if (error.code === 'ENOENT') {
            return res.status(404).json({ error: "Arquivo M3U não encontrado no servidor." });
        }
        res.status(500).json({ error: "Erro ao ler o arquivo M3U." });
    }
};

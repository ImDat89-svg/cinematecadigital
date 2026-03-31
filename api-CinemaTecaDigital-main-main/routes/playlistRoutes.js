const express = require('express');
const router = express.Router();
const playlistController = require('../controllers/playlistController');

// Rota para obter todas as playlists
router.get('/', playlistController.getAll);

// Rota para adicionar uma nova playlist
router.post('/', playlistController.addNew);

// Rota para obter uma playlist pelo nome
router.get('/name/:name', playlistController.getByName);

// Rota para obter uma playlist por um identificador único (por exemplo, nome)
router.get('/:name', playlistController.getPlaylist);

module.exports = router;

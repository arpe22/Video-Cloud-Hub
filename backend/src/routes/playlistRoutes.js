const express = require("express");
const router = express.Router();
const {
  getAllPlaylists, // Agregado
  createPlaylist,
  addVideo,
  getPlaylistContent,
} = require("../controllers/playlistController");

router.get("/", getAllPlaylists); // Obtener todas las listas (NUEVO)
router.post("/", createPlaylist); // Crear playlist
router.post("/add-video", addVideo); // Vincular video a lista
router.get("/:id", getPlaylistContent); // Ver videos de una lista

module.exports = router;

const PlaylistService = require("../services/playlistService");

// Obtener todas las listas (NUEVO)
const getAllPlaylists = async (req, res) => {
  try {
    const playlists = await PlaylistService.getAllPlaylists();
    res.json(playlists);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener las listas" });
  }
};

const createPlaylist = async (req, res) => {
  try {
    const { nombre, usuario_id } = req.body;
    const playlist = await PlaylistService.createPlaylist(nombre, usuario_id);
    res.status(201).json(playlist);
  } catch (error) {
    res.status(500).json({ error: "Error al crear la playlist" });
  }
};

const addVideo = async (req, res) => {
  try {
    const { playlistId, videoId } = req.body;
    await PlaylistService.addVideoToPlaylist(playlistId, videoId);
    res.json({ message: "Video vinculado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al vincular video" });
  }
};

const getPlaylistContent = async (req, res) => {
  try {
    const { id } = req.params;
    const content = await PlaylistService.getPlaylistWithVideos(id);
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener contenido" });
  }
};

module.exports = {
  getAllPlaylists, // Exportado
  createPlaylist,
  addVideo,
  getPlaylistContent,
};

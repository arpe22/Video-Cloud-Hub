const VideoService = require("../services/videoService");

const getAllVideos = async (req, res) => {
  try {
    const { search } = req.query; // Captura el parámetro ?search=...
    const videos = await VideoService.getAll(search);
    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener videos" });
  }
};

const createVideo = async (req, res) => {
  try {
    const video = await VideoService.create(req.body);
    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ error: "Error al crear video" });
  }
};

// Nueva función: Actualizar
const updateVideo = async (req, res) => {
  try {
    const video = await VideoService.update(req.params.id, req.body);
    if (!video) return res.status(404).json({ error: "Video no encontrado" });
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar video" });
  }
};

// Nueva función: Eliminar
const deleteVideo = async (req, res) => {
  try {
    await VideoService.delete(req.params.id);
    res.json({ message: "Video eliminado" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar video" });
  }
};

module.exports = { getAllVideos, createVideo, updateVideo, deleteVideo };

const db = require("../config/db");

const PlaylistService = {
  // Obtener todas las playlists (NUEVO: Para el Sidebar)
  async getAllPlaylists() {
    const query = "SELECT * FROM playlists ORDER BY id DESC";
    const { rows } = await db.query(query);
    return rows;
  },

  // Crear una nueva lista
  async createPlaylist(nombre, usuario_id) {
    const query =
      "INSERT INTO playlists (nombre, usuario_id) VALUES ($1, $2) RETURNING *";
    const { rows } = await db.query(query, [nombre, usuario_id]);
    return rows[0];
  },

  // Agregar un video a una lista (Relación Muchos a Muchos)
  async addVideoToPlaylist(playlistId, videoId) {
    const query =
      "INSERT INTO playlist_videos (playlist_id, video_id) VALUES ($1, $2) ON CONFLICT DO NOTHING";
    await db.query(query, [playlistId, videoId]);
    return { message: "Video agregado a la playlist" };
  },

  // Obtener una playlist con todos sus videos
  async getPlaylistWithVideos(playlistId) {
    const query = `
      SELECT p.nombre as playlist_nombre, v.* FROM playlists p
      JOIN playlist_videos pv ON p.id = pv.playlist_id
      JOIN videos v ON pv.video_id = v.id
      WHERE p.id = $1
    `;
    const { rows } = await db.query(query, [playlistId]);
    return rows;
  },
};

module.exports = PlaylistService;

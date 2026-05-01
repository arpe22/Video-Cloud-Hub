const express = require("express");
const router = express.Router();
const {
  getAllVideos,
  createVideo,
  updateVideo,
  deleteVideo,
} = require("../controllers/videoController");
const CheckpointService = require("../services/checkpointService");

// Rutas de Catálogo
router.get("/", getAllVideos);
router.post("/", createVideo);
router.put("/:id", updateVideo);
router.delete("/:id", deleteVideo);

// Ruta de Checkpoints (Estado en Redis)
router.post("/checkpoint", async (req, res) => {
  const { userId, videoId, timestamp } = req.body;
  await CheckpointService.saveCheckpoint(userId, videoId, timestamp);
  res.sendStatus(200);
});

router.get("/checkpoint/:userId/:videoId", async (req, res) => {
  const { userId, videoId } = req.params;
  const timestamp = await CheckpointService.getCheckpoint(userId, videoId);
  res.json({ timestamp });
});

module.exports = router;

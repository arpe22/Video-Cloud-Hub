require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const videoRoutes = require("./routes/videoRoutes");
const playlistRoutes = require("./routes/playlistRoutes");

const app = express();

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json());

// 1. Servir archivos estáticos
// Esto buscará automáticamente el 'index.html' cuando entres a http://localhost:3000
const frontendPath = path.join(__dirname, "../frontend");
app.use(express.static(frontendPath));

// --- RUTAS DE LA API ---
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Servidor Video Cloud Hub funcionando" });
});

app.use("/api/videos", videoRoutes);
app.use("/api/playlists", playlistRoutes);

// 2. Manejador de errores para rutas no encontradas (en lugar del asterisco problemático)
app.use((req, res, next) => {
  // Si no es una ruta de la API, intentamos servir el index.html
  if (!req.url.startsWith("/api")) {
    res.sendFile(path.join(frontendPath, "index.html"));
  } else {
    res.status(404).json({ error: "Ruta de API no encontrada" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});

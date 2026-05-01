const API_URL = "http://localhost:3000/api/videos";
const PLAYLIST_API = "http://localhost:3000/api/playlists";
const USER_ID = 1;
let currentVideoId = null;
let currentPlaylistId = null;
let saveInterval = null;
let editingVideoId = null;

// --- 1. INICIALIZACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
  fetchVideos();
  fetchPlaylists();
  setupSearch();
  setupForms();
  setupNavigation();
});

// --- 2. GESTIÓN DEL CATÁLOGO (READ) ---
async function fetchVideos(search = "") {
  try {
    const res = await fetch(`${API_URL}?search=${search}`);
    const videos = await res.json();
    renderVideos(videos);
  } catch (err) {
    console.error("Error al cargar la colección:", err);
  }
}

function renderVideos(videos) {
  const grid = document.getElementById("videoGrid");
  if (videos.length === 0) {
    grid.innerHTML = `<p class="text-slate-500 col-span-full text-center py-20 font-light italic">No se encontraron archivos en la colección.</p>`;
    return;
  }

  grid.innerHTML = videos
    .map(
      (v) => `
        <div class="video-card group">
            <div class="aspect-video bg-slate-900 relative cursor-pointer overflow-hidden" 
                 onclick="openPlayer(${v.id}, '${v.url_video}', '${v.titulo}')">
                <div class="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-all flex items-center justify-center">
                    <div class="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all border border-white/20">
                        <span class="text-white text-xs ml-1">▶</span>
                    </div>
                </div>
                <div class="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-[10px] font-bold px-2 py-1 rounded text-white tracking-widest uppercase">
                    Archive
                </div>
            </div>
            <div class="p-6">
                <div class="flex justify-between items-start mb-2">
                    <span class="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">
                        ${v.categoria || "General"}
                    </span>
                    <div class="flex gap-3">
                        <button onclick="promptAddToPlaylist(${v.id})" class="text-blue-400 hover:text-white transition-colors text-[10px] font-bold tracking-tighter">+ LIST</button>
                        <button onclick="openEditor(${v.id})" class="text-slate-600 hover:text-white transition-colors text-[10px] font-bold tracking-tighter">EDIT</button>
                        <button onclick="deleteVideo(${v.id})" class="text-slate-600 hover:text-red-400 transition-colors text-[10px] font-bold tracking-tighter">DELETE</button>
                    </div>
                </div>
                <h4 class="text-white font-medium text-lg leading-snug mb-2 group-hover:text-blue-400 transition-colors truncate">
                    ${v.titulo}
                </h4>
                <p class="text-slate-500 text-xs font-light line-clamp-2 leading-relaxed">
                    ${v.descripcion || "No additional metadata provided for this asset."}
                </p>
            </div>
        </div>
    `,
    )
    .join("");
}

// --- 3. REPRODUCTOR Y CHECKPOINTS ---
async function openPlayer(id, url, titulo) {
  currentVideoId = id;
  document.getElementById("playingTitle").innerText = titulo;
  const player = document.getElementById("videoPlayer");
  const playerOverlay = document.getElementById("playerOverlay");

  // Como ahora usamos rutas locales, nos aseguramos que el src sea correcto
  player.src = url;

  try {
    const res = await fetch(`${API_URL}/checkpoint/${USER_ID}/${id}`);
    const { timestamp } = await res.json();
    const time = parseFloat(timestamp);

    if (time > 5) {
      const min = Math.floor(time / 60);
      const sec = Math.floor(time % 60);
      document.getElementById("resumeTimeLabel").innerText =
        `${min}:${sec < 10 ? "0" : ""}${sec}`;
      document.getElementById("resumeModal").classList.remove("hidden");

      document.getElementById("btnResume").onclick = () => {
        player.currentTime = time;
        startPlayback();
      };
      document.getElementById("btnDismiss").onclick = () => startPlayback();
    } else {
      startPlayback();
    }
  } catch (err) {
    startPlayback();
  }

  function startPlayback() {
    document.getElementById("resumeModal").classList.add("hidden");
    playerOverlay.classList.remove("hidden");
    player.play();
    if (saveInterval) clearInterval(saveInterval);
    saveInterval = setInterval(() => saveProgress(player.currentTime), 5000);
  }
}

function closePlayer() {
  const player = document.getElementById("videoPlayer");
  saveProgress(player.currentTime);
  player.pause();
  clearInterval(saveInterval);
  document.getElementById("playerOverlay").classList.add("hidden");
}

async function saveProgress(time) {
  if (!currentVideoId) return;
  fetch(`${API_URL}/checkpoint`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: USER_ID,
      videoId: currentVideoId,
      timestamp: time,
    }),
  });
}

// --- 4. MODALES Y FORMULARIOS ---

// Modal de Carga (Nuevo)
function openModal() {
  document.getElementById("uploadForm").reset();
  document.getElementById("fileNameDisplay").innerText =
    "Click to browse or drag video here";
  document.getElementById("uploadModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("uploadModal").classList.add("hidden");
}

// Modal de Edición (Metadata)
async function openEditor(id) {
  editingVideoId = id;
  const res = await fetch(API_URL);
  const videos = await res.json();
  const video = videos.find((v) => v.id === id);

  if (video) {
    document.getElementById("editTitulo").value = video.titulo;
    document.getElementById("editDescripcion").value = video.descripcion;
    document.getElementById("editCategoria").value = video.categoria;
    document.getElementById("editUrl").value = video.url_video; // Solo lectura ahora
    document.getElementById("editorModal").classList.remove("hidden");
  }
}

function closeEditor() {
  document.getElementById("editorModal").classList.add("hidden");
}

function setupForms() {
  // A. Lógica para SUBIR NUEVO VIDEO (Usa FormData)
  document
    .getElementById("uploadForm")
    .addEventListener("submit", async (e) => {
      e.preventDefault();

      const formData = new FormData();
      formData.append("titulo", document.getElementById("uploadTitle").value);
      formData.append(
        "categoria",
        document.getElementById("uploadCategory").value,
      );
      formData.append(
        "descripcion",
        document.getElementById("uploadDescription").value,
      );
      formData.append("video", document.getElementById("videoFile").files[0]);

      const xhr = new XMLHttpRequest();
      const progressContainer = document.getElementById("progressContainer");
      const progressBar = document.getElementById("progressBar");
      const progressPercent = document.getElementById("progressPercent");

      // 1. Mostrar la barra al iniciar
      progressContainer.classList.remove("hidden");

      // 2. Rastrear el progreso
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round(
            (event.loaded / event.total) * 100,
          );
          progressBar.style.width = percentComplete + "%";
          progressPercent.innerText = percentComplete + "%";
        }
      };

      // 3. Manejar la respuesta
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          alert("¡Archivo indexado correctamente!");
          closeModal();
          fetchVideos();
        } else {
          alert("Error en el servidor: " + xhr.responseText);
        }
        progressContainer.classList.add("hidden");
      };

      xhr.onerror = () => {
        alert("Error de red o conexión fallida.");
        progressContainer.classList.add("hidden");
      };

      // 4. Enviar
      xhr.open("POST", API_URL);
      xhr.send(formData);
    });

  // B. Lógica para EDITAR METADATOS (Sigue siendo JSON)
  document.getElementById("editForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    // Recolectamos todos los campos, incluyendo la URL (aunque sea readonly)
    const data = {
      titulo: document.getElementById("editTitulo").value,
      descripcion: document.getElementById("editDescripcion").value,
      categoria: document.getElementById("editCategoria").value,
      url_video: document.getElementById("editUrl").value, // ¡Esta es la línea clave!
    };

    try {
      await fetch(`${API_URL}/${editingVideoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      closeEditor();
      fetchVideos();
    } catch (err) {
      alert("Error al actualizar metadatos");
    }
  });

  // C. Lógica de Playlists
  document
    .getElementById("playlistForm")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const nombre = document.getElementById("playlistName").value;
      try {
        await fetch(PLAYLIST_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre, usuario_id: USER_ID }),
        });
        closePlaylistModal();
        fetchPlaylists();
      } catch (err) {
        alert("Error al crear la playlist");
      }
    });
}

// --- 5. OTROS EVENTOS ---
async function deleteVideo(id) {
  if (confirm("¿Estás seguro de que deseas eliminar este activo?")) {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      fetchVideos();
    } catch (err) {
      console.error(err);
    }
  }
}

function setupSearch() {
  document
    .getElementById("searchInput")
    .addEventListener("input", (e) => fetchVideos(e.target.value));
}

function setupNavigation() {
  document.getElementById("navLibrary").onclick = (e) => {
    e.preventDefault();
    currentPlaylistId = null;
    document.getElementById("sectionTitle").innerText = "Video Library";
    fetchVideos();
  };
}

// Reutilizamos tus funciones de Playlists existentes...
async function fetchPlaylists() {
  try {
    const res = await fetch(PLAYLIST_API);
    const playlists = await res.json();
    renderPlaylistSidebar(playlists);
  } catch (err) {
    console.error("Error al cargar playlists:", err);
  }
}

function renderPlaylistSidebar(playlists) {
  const container = document.getElementById("playlistSidebarList");
  container.innerHTML = playlists
    .map(
      (p) => `
    <a href="#" onclick="loadPlaylistContent(${p.id}, '${p.nombre}')" 
       class="nav-item text-xs font-light py-2 px-4 hover:bg-slate-900 rounded-lg flex items-center gap-3 transition-all">
        <span class="text-blue-500/50">#</span> ${p.nombre}
    </a>
  `,
    )
    .join("");
}

async function loadPlaylistContent(id, nombre) {
  currentPlaylistId = id;
  document.getElementById("sectionTitle").innerText = nombre;
  try {
    const res = await fetch(`${PLAYLIST_API}/${id}`);
    const videos = await res.json();
    renderVideos(videos);
  } catch (err) {
    console.error("Error al cargar contenido de la playlist:", err);
  }
}

function openPlaylistModal() {
  document.getElementById("playlistModal").classList.remove("hidden");
}
function closePlaylistModal() {
  document.getElementById("playlistModal").classList.add("hidden");
}

async function promptAddToPlaylist(videoId) {
  const res = await fetch(PLAYLIST_API);
  const playlists = await res.json();
  if (playlists.length === 0) return alert("Crea una playlist primero.");

  const opciones = playlists.map((p, i) => `${i + 1}. ${p.nombre}`).join("\n");
  const eleccion = prompt(`Selecciona la playlist:\n\n${opciones}`);

  if (eleccion && playlists[eleccion - 1]) {
    const playlistId = playlists[eleccion - 1].id;
    await fetch(`${PLAYLIST_API}/add-video`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playlistId, videoId }),
    });
    alert("Vinculado correctamente.");
  }
}

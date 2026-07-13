/* =========================================================
   GALERÍA DE INVITADOS
   Sube fotos a Supabase Storage y permite a la quinceañera
   (con clave) verlas y descargarlas.
   ========================================================= */

let supabaseClient = null;

function isSupabaseConfigured() {
  // Simplificado: Solo verifica que las variables tengan texto y no estén vacías
  return (
    CONFIG.SUPABASE_URL && 
    CONFIG.SUPABASE_URL.trim() !== "" &&
    CONFIG.SUPABASE_ANON_KEY && 
    CONFIG.SUPABASE_ANON_KEY.trim() !== ""
  );
}

function getSupabase() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(
      CONFIG.SUPABASE_URL,
      CONFIG.SUPABASE_ANON_KEY
    );
  }
  return supabaseClient;
}

function slugify(text) {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "invitado";
}

/* ---------- Subida de fotos ---------- */

function initUploadForm() {
  const form = document.getElementById("upload-form");
  const nameInput = document.getElementById("guest-name");
  const filesInput = document.getElementById("guest-photos");
  const fileHint = document.getElementById("file-hint");
  const statusEl = document.getElementById("upload-status");
  const btn = document.getElementById("upload-btn");

  filesInput.addEventListener("change", () => {
    const n = filesInput.files.length;
    fileHint.textContent = n
      ? `${n} foto${n > 1 ? "s" : ""} seleccionada${n > 1 ? "s" : ""}`
      : "Toca para elegir una o varias fotos";
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const files = Array.from(filesInput.files);

    if (!name || files.length === 0) return;

    if (!isSupabaseConfigured()) {
      statusEl.textContent =
        "⚠ Aún no se configuró el almacenamiento (Supabase). Revisa js/config.js y el README.";
      return;
    }

    const client = getSupabase();
    btn.disabled = true;
    statusEl.textContent = "Subiendo fotos...";

    const guestSlug = slugify(name);
    let uploaded = 0;

   for (const file of files) {
      // 1. Extraemos la extensión de forma segura
      const fileExt = file.name.split('.').pop().toLowerCase();
      // 2. Limpiamos el nombre original sin la extensión
      const originalNameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.'));
      const cleanFileName = slugify(originalNameWithoutExt);
      
   
      // Enviar el archivo forzando el contentType para evitar bloqueos
      const { error } = await client.storage
        .from(CONFIG.STORAGE_BUCKET)
        .upload(path, file, { 
          upsert: false,
          contentType: file.type
        });

      if (!error) uploaded++;
    }
    btn.disabled = false;

    if (uploaded === files.length) {
      statusEl.textContent = `✓ ¡Gracias ${name}! Se subieron ${uploaded} foto(s).`;
      form.reset();
      fileHint.textContent = "Toca para elegir una o varias fotos";
    } else if (uploaded > 0) {
      statusEl.textContent = `Se subieron ${uploaded} de ${files.length} fotos. Intenta de nuevo con las restantes.`;
    } else {
      statusEl.textContent =
        "⚠ No se pudieron subir las fotos. Verifica tu conexión o la configuración del bucket.";
    }
  });
}

/* ---------- Panel de la quinceañera ---------- */

function initAdminPanel() {
  const toggle = document.getElementById("admin-toggle");
  const panel = document.getElementById("admin-panel");
  const form = document.getElementById("admin-form");
  const passInput = document.getElementById("admin-pass");
  const statusEl = document.getElementById("admin-status");
  const galleryView = document.getElementById("gallery-view");
  const galleryGrid = document.getElementById("gallery-grid");
  const downloadAllBtn = document.getElementById("download-all-btn");

  toggle.addEventListener("click", () => {
    panel.classList.toggle("hidden");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (passInput.value !== CONFIG.ADMIN_PASSCODE) {
      statusEl.textContent = "Clave incorrecta.";
      return;
    }

    if (!isSupabaseConfigured()) {
      statusEl.textContent =
        "⚠ Aún no se configuró el almacenamiento (Supabase). Revisa js/config.js.";
      return;
    }

    statusEl.textContent = "Cargando fotos...";
    const client = getSupabase();
    const allFiles = await listAllPhotos(client);

    galleryGrid.innerHTML = "";

    if (allFiles.length === 0) {
      galleryGrid.innerHTML = `<p class="gallery-empty">Todavía no hay fotos subidas por invitados.</p>`;
    } else {
      for (const item of allFiles) {
        const { data } = client.storage
          .from(CONFIG.STORAGE_BUCKET)
          .getPublicUrl(item.fullPath);

        const link = document.createElement("a");
        link.href = data.publicUrl;
        link.target = "_blank";
        link.rel = "noopener";
        link.title = item.fullPath;

        const img = document.createElement("img");
        img.src = data.publicUrl;
        img.loading = "lazy";
        img.alt = `Foto subida por ${item.folder}`;

        link.appendChild(img);
        galleryGrid.appendChild(link);
      }
    }

    statusEl.textContent = "";
    galleryView.classList.remove("hidden");

    downloadAllBtn.onclick = () => {
      allFiles.forEach((item) => {
        const { data } = client.storage
          .from(CONFIG.STORAGE_BUCKET)
          .getPublicUrl(item.fullPath);
        const a = document.createElement("a");
        a.href = data.publicUrl;
        a.download = item.name;
        a.target = "_blank";
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    };
  });
}

async function listAllPhotos(client) {
  const results = [];
  const { data: folders, error } = await client.storage
    .from(CONFIG.STORAGE_BUCKET)
    .list("", { limit: 1000 });

  if (error || !folders) return results;

  for (const folder of folders) {
    const { data: files } = await client.storage
      .from(CONFIG.STORAGE_BUCKET)
      .list(folder.name, { limit: 1000 });

    if (files && files.length) {
      files.forEach((f) => {
        results.push({
          name: f.name,
          folder: folder.name,
          fullPath: `${folder.name}/${f.name}`,
        });
      });
    }
  }
  return results;
}

// Corregido el cierre de la carga del documento aquí
document.addEventListener("DOMContentLoaded", () => {
  initUploadForm();
  initAdminPanel();
});
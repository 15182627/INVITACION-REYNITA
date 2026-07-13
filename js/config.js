/* =========================================================
   CONFIGURACIÓN
   Edita estos valores con tus propios datos.
   ========================================================= */

const CONFIG = {
  // --- Fecha y hora del evento (usada por la cuenta regresiva) ---
  // Formato ISO. -04:00 es la zona horaria de Bolivia.
  EVENT_DATE_ISO: "2026-07-18T18:00:00-04:00",

  // --- Clave para que SOLO la quinceañera vea y descargue las fotos ---
  // Cámbiala por una clave que solo tú conozcas.
  ADMIN_PASSCODE: "chaclunaoso",

  // --- Supabase (almacenamiento de las fotos de los invitados) ---
  // 1. Crea un proyecto gratis en https://supabase.com
  // 2. Ve a Project Settings > API y copia la "Project URL" y la "anon public key"
  // 3. Pégalas abajo.
  SUPABASE_URL: "https://wvrpstjgxnlhuzbvnfhb.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2cnBzdGpneG5saHV6YnZuZmhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4MDA3NjYsImV4cCI6MjA5OTM3Njc2Nn0.YNnr9OmlnrKTD5IMfdnQjdz3AImr9Z6dxcFstMVYCEc",

  // Nombre del bucket de Storage donde se guardan las fotos.
  // Debes crear un bucket con este mismo nombre en Supabase (ver README.md).
  STORAGE_BUCKET: "fotos-fiesta",
};

# Mis XV Años · Jhoselin Reyna 🦋🌸

Invitación digital interactiva: sobre animado que se abre con mariposas
volando, tarjeta de invitación con carrusel de fotos, cuenta regresiva,
datos del evento y un espacio donde los invitados pueden subir sus fotos
de la fiesta para que la quinceañera las recupere después.

Todo el sitio es **HTML + CSS + JavaScript puro** (sin frameworks, sin
paso de compilación) para que puedas subirlo directo a GitHub Pages.

---

## 1. Estructura del proyecto

```
quince-invitacion/
├── index.html          → toda la página (sobre + invitación)
├── css/style.css        → estilos, tema rosa bebé, animaciones
├── js/config.js         → AQUÍ EDITAS tus datos y claves
├── js/gallery.js        → subida y descarga de fotos (Supabase)
├── js/main.js           → animación del sobre, mariposas, slider, contador
└── assets/photos/       → coloca aquí foto1.jpg, foto2.jpg, foto3.jpg
```

---

## 2. Antes de publicar: 3 cosas que debes editar

### a) Las 3 fotos del carrusel
Copia tus fotos a `assets/photos/` como `foto1.jpg`, `foto2.jpg`,
`foto3.jpg`, y en `index.html` reemplaza cada bloque
`<div class="slide-placeholder">...</div>` por
`<img src="assets/photos/foto1.jpg" alt="Jhoselin">` (instrucciones
también están en `assets/photos/LEEME.txt`).

### b) El enlace del mapa
En `index.html`, busca `id="map-link"` y reemplaza la URL por el enlace
real de Google Maps del salón "La Glorieta" (o pega la ubicación exacta
que tenías en tu QR original).

### c) La clave de acceso de la quinceañera
En `js/config.js`, cambia `ADMIN_PASSCODE` por una clave que solo tú
conozcas — es la que usarás para entrar al panel donde se ven y
descargan todas las fotos que suban los invitados.

---

## 3. Cómo funciona el álbum de fotos de invitados (la parte de la base de datos)

Pediste que las fotos que suban los invitados queden guardadas en algún
lugar donde tú (la quinceañera) las puedas recuperar después. GitHub
Pages **solo sirve archivos estáticos**: no tiene servidor ni base de
datos propia, así que no puede recibir ni guardar archivos por sí solo.

**Decisión que tomé:** conectar el sitio a **Supabase** (una base de
datos/almacenamiento en la nube, con plan gratuito) usando su Storage.
Elegí Supabase en vez de otras opciones por esto:

| Opción considerada | Por qué no la usé |
|---|---|
| Guardar fotos en el propio repo de GitHub | Requeriría un backend que reciba el archivo y haga commit al repo — GitHub Pages no puede ejecutar ese código, y exponer un token de GitHub en el navegador es inseguro. |
| Firebase Storage | Funciona igual de bien, pero Supabase tiene un panel más simple para ver/descargar archivos manualmente y su capa gratuita es generosa. |
| Guardar en `localStorage` del navegador | Descartado: cada invitado vería solo lo que suba desde su propio celular, nunca lo que suben los demás, y tú no podrías recuperar nada. |

**Cómo queda armado:**
- Cada invitado sube foto(s) + su nombre desde el formulario del sitio.
- Las fotos se guardan en una carpeta con su nombre dentro de un
  *bucket* (contenedor) de Supabase Storage.
- Tú entras al apartado **"Acceso para la quinceañera"**, escribes tu
  clave, y ahí ves todas las fotos de todos los invitados en una
  galería, con opción de "Descargar todo".

### Configurar Supabase (una sola vez, gratis, ~5 minutos)

1. Crea una cuenta en **https://supabase.com** y un proyecto nuevo.
2. En el menú lateral ve a **Storage** → **New bucket**.
   - Nombre: `fotos-fiesta` (debe coincidir con `STORAGE_BUCKET` en
     `js/config.js`).
   - Actívalo como **Public bucket** (así las imágenes se pueden ver
     desde el sitio sin configuración extra).
3. Ve a **Storage → Policies** y agrega una política que permita
   `INSERT` (subir) a cualquiera (`anon`), para que los invitados
   puedan subir sin necesidad de iniciar sesión. Ejemplo rápido desde
   el editor SQL de Supabase:

   ```sql
   create policy "Cualquiera puede subir fotos"
   on storage.objects for insert
   to anon
   with check (bucket_id = 'fotos-fiesta');

   create policy "Cualquiera puede ver fotos"
   on storage.objects for select
   to anon
   using (bucket_id = 'fotos-fiesta');
   ```

4. Ve a **Project Settings → API** y copia:
   - **Project URL** → pégala en `SUPABASE_URL` (js/config.js)
   - **anon public key** → pégala en `SUPABASE_ANON_KEY` (js/config.js)
5. Listo. Guarda el archivo y sube el proyecto a GitHub.

> ⚠️ Nota de seguridad honesta: la clave `ADMIN_PASSCODE` protege el
> panel de forma sencilla (evita que cualquiera vea el álbum completo),
> pero al ser un sitio 100% estático, alguien muy insistente que revise
> el código fuente podría encontrarla. Como bucket es público para poder
> mostrar las miniaturas, técnicamente alguien con el enlace exacto de
> una foto podría abrirla directo. Para una fiesta entre familia y
> amigos esto es más que suficiente; si más adelante quieres seguridad
> a nivel de cuentas de usuario, Supabase también ofrece autenticación
> real (login con correo), pero eso ya implica más configuración.

---

## 4. Publicarlo en GitHub Pages

1. Crea un repositorio nuevo en GitHub (puede ser público o privado con
   GitHub Pages habilitado en tu plan).
2. Sube el contenido de esta carpeta (`quince-invitacion/`) a la raíz
   del repositorio.
3. Ve a **Settings → Pages** en el repositorio.
4. En **Source**, elige la rama `main` y la carpeta `/root`.
5. Guarda. En un par de minutos tu invitación estará disponible en:
   `https://tu-usuario.github.io/nombre-del-repo/`

Comparte ese enlace con tus invitados (por WhatsApp, por ejemplo).

---

## 5. Decisiones de diseño

- **Tema rosa bebé** con acentos dorado suave y crema, tipografía
  script (`Great Vibes`) para el nombre y serif elegante (`Cormorant
  Garamond`) para el resto — buscando el mismo aire elegante/floral de
  tu invitación original, pero en clave rosada.
- **El sobre** es el elemento protagonista: se abre con una animación
  de solapa 3D, el sello con las iniciales "J·R" se rompe, y de ahí
  salen mariposas de papel (SVG animadas con aleteo real) que vuelan
  hacia arriba antes de mostrar la tarjeta. Luego, dentro de la
  invitación, quedan algunas mariposas flotando suavemente de fondo.
- **Carrusel de 3 fotos** con transición en cruz (fade), como pediste
  guiándote por la segunda imagen que enviaste.
- Toda la información (fecha, hora, padres, ubicación, código de
  vestimenta) está tomada literalmente de tu invitación original en
  papel.
- El sitio es completamente responsive (se ve bien en celular, que es
  donde la mayoría de tus invitados lo abrirán).

---

## 6. Probarlo en tu computadora antes de subirlo

No necesitas instalar nada especial. Solo abre `index.html`
directamente en tu navegador, o si quieres un servidor local simple:

```bash
cd quince-invitacion
python3 -m http.server 8000
```

y visita `http://localhost:8000` en tu navegador.

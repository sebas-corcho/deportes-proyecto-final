# Proyecto Final - Deportes (Fútbol)

Sitio web sencillo sobre **Deportes (Fútbol)** con:
- Introducción al tema
- Galería de imágenes **locales** (dentro del proyecto)
- Formulario de comentarios (interactivo)
- Comentarios mostrados dinámicamente (sin recargar)
- Backend en Node.js + Express con API REST (sin base de datos)

## 1) Requisitos
- Node.js 18+ (recomendado)
- npm

## 2) Instalación y ejecución local (paso a paso)
1. Descarga o clona el repositorio:
   - `git clone <TU_REPO>`
   - `cd deportes-proyecto-final`

2. Instala dependencias:
   - `npm install`

3. Agrega imágenes locales:
   - Copia 3–5 imágenes en `public/img/`
   - Nómbralas: `futbol1.jpg`, `futbol2.jpg`, `futbol3.jpg`, `futbol4.jpg`, `futbol5.jpg`
   - (O ajusta los nombres en `public/index.html`)

4. Inicia el servidor:
   - `npm start`

5. Abre en el navegador:
   - http://localhost:3000

## 3) Endpoints del backend
- GET `/api/comments`
  - Devuelve un JSON con el arreglo de comentarios.
- POST `/api/comments`
  - Recibe `{ "name": "...", "message": "..." }`
  - Valida y guarda en memoria.

> Nota: al no usar base de datos, los comentarios se reinician si el servidor se reinicia.

## 4) Subir a GitHub (paso a paso)
1. Crea un repositorio en GitHub (vacío).
2. En tu proyecto local:
   - `git init`
   - `git add .`
   - `git commit -m "Proyecto final deportes (fútbol)"`
3. Conecta y sube:
   - `git branch -M main`
   - `git remote add origin <URL_DE_TU_REPO>`
   - `git push -u origin main`

## 5) Despliegue en Render (Web Service) desde GitHub
1. Entra a Render y selecciona: **New +** → **Web Service**
2. Conecta tu cuenta de GitHub y elige el repositorio del proyecto.
3. Configura:
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Render detectará el puerto automáticamente. El servidor usa:
   - `const PORT = process.env.PORT || 3000;`
5. Presiona **Create Web Service** y espera el deploy.
6. Abre la URL pública que Render te entrega.

## 6) Notas de evaluación
- No se usa `innerHTML` para renderizar comentarios (se usa `createElement` y `textContent`).
- Se validan datos en frontend y backend.
- Se manejan códigos HTTP: 200/201 en éxito, 400 en validación, 500 en error interno.
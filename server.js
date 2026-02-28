const path = require("path");
const express = require("express");
const session = require("express-session");

const app = express();

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "cambia-esto-por-uno-seguro",
    resave: false,
    saveUninitialized: true,
    cookie: { httpOnly: true, sameSite: "lax" }
  })
);

app.use(express.static(path.join(__dirname, "public")));

function normalizeString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validatePayload(body) {
  const errors = [];
  const name = normalizeString(body?.name);
  const message = normalizeString(body?.message);

  if (!name) errors.push("El nombre es obligatorio.");
  if (!message) errors.push("El comentario es obligatorio.");

  if (name.length > 30) errors.push("El nombre no puede superar 30 caracteres.");
  if (message.length > 300) errors.push("El comentario no puede superar 300 caracteres.");

  const alphaNumCount = message.replace(/[^\p{L}\p{N}]/gu, "").length;
  if (message && alphaNumCount < 2) errors.push("El comentario debe tener al menos 2 caracteres alfanuméricos.");

  return { ok: errors.length === 0, errors, name, message };
}

function ensureSessionComments(req) {
  if (!Array.isArray(req.session.comments)) req.session.comments = [];
  return req.session.comments;
}

app.get("/api/comments", (req, res) => {
  const comments = ensureSessionComments(req);
  res.status(200).json({ ok: true, data: comments });
});

app.post("/api/comments", (req, res) => {
  try {
    const { ok, errors, name, message } = validatePayload(req.body);

    if (!ok) {
      return res.status(400).json({ ok: false, errors });
    }

    const comments = ensureSessionComments(req);

    const newComment = {
      id: Date.now(),
      name,
      message,
      createdAt: new Date().toISOString()
    };

    comments.unshift(newComment);

    return res.status(201).json({ ok: true, data: newComment });
  } catch (e) {
    return res.status(500).json({ ok: false, errors: ["Error interno del servidor."] });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
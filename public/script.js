"use strict";

const API_URL = "/api/comments";

const form = document.getElementById("commentForm");
const nameInput = document.getElementById("name");
const messageInput = document.getElementById("message");

const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const refreshBtn = document.getElementById("refreshBtn");

const commentsList = document.getElementById("commentsList");
const loadingBox = document.getElementById("loadingBox");
const counter = document.getElementById("counter");

const modal = document.getElementById("feedbackModal");
const modalTitle = document.getElementById("modalTitle");
const errorsList = document.getElementById("errors");
const closeModalBtn = document.getElementById("closeModalBtn");

const LIMITS = { nameMax: 30, messageMax: 300 };

function setLoading(isLoading) {
  loadingBox.hidden = !isLoading;
  submitBtn.disabled = isLoading;
  refreshBtn.disabled = isLoading;
  resetBtn.disabled = isLoading;
}

function clearNodeChildren(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function openModal(title, messages, isSuccess) {
  modalTitle.textContent = title;
  clearNodeChildren(errorsList);

  if (Array.isArray(messages) && messages.length > 0) {
    for (const msg of messages) {
      const li = document.createElement("li");
      li.textContent = msg;
      if (isSuccess) li.className = "success-msg";
      errorsList.appendChild(li);
    }
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    alert(messages?.join("\n") || title);
  }
}

function closeModal() {
  if (typeof modal.close === "function") modal.close();
}

function validateForm() {
  const errors = [];
  const name = nameInput.value.trim();
  const message = messageInput.value.trim();

  if (!name) errors.push("El nombre es obligatorio.");
  if (!message) errors.push("El comentario es obligatorio.");

  if (name.length > LIMITS.nameMax) errors.push(`El nombre no puede superar ${LIMITS.nameMax} caracteres.`);
  if (message.length > LIMITS.messageMax) errors.push(`El comentario no puede superar ${LIMITS.messageMax} caracteres.`);

  const alphaNumCount = message.replace(/[^\p{L}\p{N}]/gu, "").length;
  if (message && alphaNumCount < 2) errors.push("El comentario debe tener al menos 2 caracteres alfanuméricos.");

  return errors;
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Fecha desconocida";
  return d.toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}

function renderCommentItem(comment) {
  const li = document.createElement("li");
  li.className = "comment";

  const head = document.createElement("div");
  head.className = "comment-head";

  const nameEl = document.createElement("span");
  nameEl.className = "comment-name";
  nameEl.textContent = comment.name;

  const dateEl = document.createElement("span");
  dateEl.className = "comment-date";
  dateEl.textContent = formatDate(comment.createdAt);

  head.appendChild(nameEl);
  head.appendChild(dateEl);

  const msg = document.createElement("p");
  msg.textContent = comment.message;

  li.appendChild(head);
  li.appendChild(msg);

  return li;
}

function renderComments(comments) {
  clearNodeChildren(commentsList);

  if (!Array.isArray(comments) || comments.length === 0) {
    const empty = document.createElement("li");
    empty.className = "comment";
    empty.textContent = "Aún no hay comentarios. ¡Deja la primera jugada!";
    commentsList.appendChild(empty);
    return;
  }

  for (const c of comments) {
    commentsList.appendChild(renderCommentItem(c));
  }
}

async function fetchComments() {
  setLoading(true);

  try {
    const res = await fetch(API_URL, { method: "GET" });
    if (!res.ok) throw new Error("No se pudo cargar la lista.");

    const json = await res.json();
    if (!json?.ok) throw new Error("Respuesta inválida del servidor.");

    renderComments(json.data);
  } catch (e) {
    openModal("Error", ["No se pudieron cargar los comentarios. Intenta de nuevo."], false);
  } finally {
    setLoading(false);
  }
}

async function postComment(payload) {
  setLoading(true);

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const json = await res.json().catch(() => null);

    if (!res.ok) {
      const errs = Array.isArray(json?.errors) && json.errors.length ? json.errors : ["No se pudo enviar el comentario."];
      openModal("Revisa el formulario", errs, false);
      return;
    }

    openModal("¡Listo!", ["Tu comentario se guardó y ya está en la lista."], true);
    form.reset();
    counter.textContent = "0";
    await fetchComments();
  } catch (e) {
    openModal("Error", ["Error de red o servidor. Intenta nuevamente."], false);
  } finally {
    setLoading(false);
  }
}

messageInput.addEventListener("input", () => {
  counter.textContent = String(messageInput.value.length);
});

resetBtn.addEventListener("click", () => {
  form.reset();
  counter.textContent = "0";
  nameInput.focus();
});

refreshBtn.addEventListener("click", () => {
  fetchComments();
});

closeModalBtn.addEventListener("click", () => {
  closeModal();
});

modal.addEventListener("click", (e) => {
  const rect = modal.getBoundingClientRect();
  const inDialog =
    rect.top <= e.clientY &&
    e.clientY <= rect.top + rect.height &&
    rect.left <= e.clientX &&
    e.clientX <= rect.left + rect.width;

  if (!inDialog) closeModal();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const errors = validateForm();
  if (errors.length > 0) {
    openModal("Revisa el formulario", errors, false);
    return;
  }

  const payload = {
    name: nameInput.value.trim(),
    message: messageInput.value.trim()
  };

  postComment(payload);
});

fetchComments();
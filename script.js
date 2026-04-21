const loader = document.getElementById("loader");
const cursorGlow = document.getElementById("cursorGlow");
const driftField = document.getElementById("driftField");
const driftItems = document.querySelectorAll(".drift");
const revealItems = document.querySelectorAll(".reveal");

const memoryForm = document.getElementById("memoryForm");
const memoryWall = document.getElementById("memoryWall");

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("hidden");
  }, 2500);

  renderNotes();
});

/* reveal on scroll */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  {
    threshold: 0.15
  }
);

revealItems.forEach((item) => observer.observe(item));

/* cursor glow */
window.addEventListener("mousemove", (e) => {
  if (!cursorGlow) return;
  cursorGlow.style.left = `${e.clientX}px`;
  cursorGlow.style.top = `${e.clientY}px`;
});

/* drift movement */
if (driftField) {
  driftField.addEventListener("mousemove", (e) => {
    const rect = driftField.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    driftItems.forEach((item) => {
      const speed = parseFloat(item.dataset.speed) || 1;
      const moveX = ((x - centerX) / centerX) * 12 * speed;
      const moveY = ((y - centerY) / centerY) * 12 * speed;
      item.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
  });

  driftField.addEventListener("mouseleave", () => {
    driftItems.forEach((item) => {
      item.style.transform = `translate(0px, 0px)`;
    });
  });
}

/* local storage notes */
function getStoredNotes() {
  const stored = localStorage.getItem("memoryNotes");
  return stored ? JSON.parse(stored) : [];
}

function saveStoredNotes(notes) {
  localStorage.setItem("memoryNotes", JSON.stringify(notes));
}

function createNoteCard(note) {
  return `
    <article class="note-card">
      <div>
        <p class="note-type">${escapeHTML(note.type)}</p>
        <h3 class="note-title">${escapeHTML(note.title || "untitled")}</h3>
        <p class="note-message">${escapeHTML(note.message)}</p>
      </div>
    </article>
  `;
}

function renderNotes() {
  const notes = getStoredNotes();

  if (!memoryWall) return;

  if (notes.length === 0) {
    memoryWall.innerHTML = `
      <div class="note-empty">
        No notes yet. Leave the first message to someone, somewhere, or sometime.
      </div>
    `;
    return;
  }

  const newestFirst = [...notes].reverse();
  memoryWall.innerHTML = newestFirst.map(createNoteCard).join("");
}

if (memoryForm) {
  memoryForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = document.getElementById("memoryType").value.trim();
    const title = document.getElementById("memoryTitle").value.trim();
    const message = document.getElementById("memoryMessage").value.trim();

    if (!message) return;

    const notes = getStoredNotes();
    notes.push({ type, title, message });
    saveStoredNotes(notes);
    renderNotes();
    memoryForm.reset();
  });
}

/* basic sanitizing */
function escapeHTML(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
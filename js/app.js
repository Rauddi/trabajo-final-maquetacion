/* =========================================================
   DIRECTORIO DEL PROYECTO
   Funciones: cargar, mostrar, buscar, filtrar y administrar
   las personas registradas en el directorio.
   ========================================================= */

// 1. Datos iniciales
const initialPeople = [
  { name: "Osnilda Furcal Dominguez", studentId: "2022-1411", team: true },
  { name: "Raudi Alejandro Sanchez", studentId: "2026-0569", team: true },
  { name: "Braylin Leonardo Escolástico Belen", studentId: "2024-0513", team: true },
  { name: "Ronni Manuel Marte", studentId: "2026-0262", team: true },
  { name: "Karla Sanchez", studentId: "2024-1187", team: true },
  { name: "Ana Martínez", studentId: "2025-1001" },
  { name: "Carlos Rodríguez", studentId: "2025-1002" },
  { name: "María Pérez", studentId: "2025-1003" },
  { name: "José García", studentId: "2025-1004" },
  { name: "Laura Fernández", studentId: "2025-1005" },
  { name: "Pedro Sánchez", studentId: "2025-1006" },
  { name: "Sofía Ramírez", studentId: "2025-1007" },
  { name: "Miguel Torres", studentId: "2025-1008" },
  { name: "Isabel Castillo", studentId: "2025-1009" },
  { name: "Luis González", studentId: "2025-1010" },
  { name: "Carmen Díaz", studentId: "2025-1011" },
  { name: "David Hernández", studentId: "2025-1012" },
  { name: "Gabriela López", studentId: "2025-1013" },
  { name: "Andrés Jiménez", studentId: "2025-1014" },
  { name: "Daniela Reyes", studentId: "2025-1015" },
];

// Colores que se asignan a las tarjetas de las personas.
const palette = [
  ["#9a85ef", "#624bc8"],
  ["#ffae8c", "#e77c58"],
  ["#70c9ae", "#319a7a"],
  ["#80a9e8", "#4779c6"],
  ["#e89ac1", "#bd5f91"],
  ["#e6b96f", "#bd8738"],
];

// 2. Estado de la aplicación
let people = loadPeople();
let currentFilter = "todos";
let editingId = null;

// 3. Elementos del HTML utilizados por JavaScript
const grid = document.getElementById("people-grid");
const search = document.getElementById("search-input");
const modal = document.getElementById("modal-backdrop");
const form = document.getElementById("person-form");
const toast = document.getElementById("toast");

// 4. Almacenamiento y utilidades
function loadPeople() {
  try {
    const savedPeople = localStorage.getItem("directorio-proyecto-people");

    if (savedPeople) {
      return JSON.parse(savedPeople);
    }
  } catch (error) {
    console.warn("No se pudieron recuperar los datos guardados:", error);
  }

  return initialPeople.map((person, index) => ({
    ...person,
    uid: index + 1,
  }));
}

function savePeople() {
  localStorage.setItem("directorio-proyecto-people", JSON.stringify(people));
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function escapeHTML(value) {
  const characters = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value).replace(/[&<>"']/g, (character) => characters[character]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// 5. Renderizado del directorio
function renderPeople() {
  const query = search.value.trim().toLocaleLowerCase("es");

  const filteredPeople = people.filter((person) => {
    const matchesFilter = currentFilter === "todos" || person.team;
    const matchesName = person.name.toLocaleLowerCase("es").includes(query);
    const matchesId = person.studentId.toLowerCase().includes(query);

    return matchesFilter && (matchesName || matchesId);
  });

  filteredPeople.sort((personA, personB) =>
    personA.name.localeCompare(personB.name, "es"),
  );

  grid.innerHTML = filteredPeople
    .map((person, index) => {
      const colors = palette[(person.uid - 1) % palette.length];
      const teamClass = person.team ? "" : "guest";
      const teamLabel = person.team ? "INTEGRANTE DEL EQUIPO" : "DIRECTORIO";

      return `
        <article
          class="person-card"
          style="--card-accent: ${colors[0]}; animation-delay: ${Math.min(index * 35, 350)}ms"
        >
          <div class="card-top">
            <div
              class="avatar"
              style="background: linear-gradient(135deg, ${colors[0]}, ${colors[1]})"
            >
              ${escapeHTML(getInitials(person.name))}
            </div>
            <button
              class="person-menu"
              data-action="menu"
              data-id="${person.uid}"
              aria-label="Opciones de ${escapeHTML(person.name)}"
              title="Editar o eliminar"
            >
              ···
            </button>
          </div>
          <h3 class="person-name">${escapeHTML(person.name)}</h3>
          <div class="person-id">${escapeHTML(person.studentId)}</div>
          <div class="card-bottom">
            <span class="person-tag ${teamClass}">${teamLabel}</span>
            <span class="card-index">#${String(index + 1).padStart(2, "0")}</span>
          </div>
        </article>
      `;
    })
    .join("");

  document.getElementById("empty-state").hidden = filteredPeople.length > 0;
  document.getElementById("total-count").textContent = people.length;
  document.getElementById("team-count").textContent = people.filter(
    (person) => person.team,
  ).length;
  document.getElementById("all-filter-count").textContent = people.length;
  document.getElementById("result-label").textContent =
    `Mostrando ${filteredPeople.length} ${filteredPeople.length === 1 ? "persona" : "personas"}`;
}

// 6. Ventana para agregar y editar personas
function openModal(person = null) {
  editingId = person ? person.uid : null;

  document.getElementById("modal-title").textContent = person
    ? "Editar persona"
    : "Agregar persona";
  document.getElementById("person-name").value = person?.name || "";
  document.getElementById("person-id").value = person?.studentId || "";
  document.getElementById("person-team").checked = Boolean(person?.team);

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("person-name").focus(), 50);
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  form.reset();
  editingId = null;
}

// 7. Eventos de los botones y del formulario
document.getElementById("open-modal").addEventListener("click", () => {
  openModal();
});

document.getElementById("close-modal").addEventListener("click", closeModal);
document.getElementById("cancel-modal").addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) {
    closeModal();
  }

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    search.focus();
  }
});

// Guardar los datos de una persona nueva o editada.
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("person-name").value.trim();
  const studentId = document.getElementById("person-id").value.trim();
  const team = document.getElementById("person-team").checked;

  if (!name || !studentId) {
    return;
  }

  const duplicate = people.some(
    (person) =>
      person.studentId.toLowerCase() === studentId.toLowerCase() &&
      person.uid !== editingId,
  );

  if (duplicate) {
    showToast("Ya existe una persona con esa matrícula.");
    return;
  }

  if (editingId !== null) {
    people = people.map((person) =>
      person.uid === editingId
        ? { ...person, name, studentId, team }
        : person,
    );
    showToast("Los datos se actualizaron correctamente.");
  } else {
    people.push({ uid: Date.now(), name, studentId, team });
    showToast("Persona agregada al directorio.");
  }

  savePeople();
  closeModal();
  renderPeople();
});

// Acciones para editar o eliminar una tarjeta.
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action='menu']");

  if (!button) {
    return;
  }

  const person = people.find((item) => item.uid === Number(button.dataset.id));

  if (!person) {
    return;
  }

  const action = prompt(
    `Opciones para ${person.name}\nEscribe E para editar o B para borrar:`,
    "E",
  );

  if (action === null) {
    return;
  }

  if (action.trim().toLowerCase() === "e") {
    openModal(person);
  } else if (action.trim().toLowerCase() === "b") {
    const confirmed = confirm(
      `¿Seguro que deseas eliminar a ${person.name} del directorio?`,
    );

    if (confirmed) {
      people = people.filter((item) => item.uid !== person.uid);
      savePeople();
      renderPeople();
      showToast("Persona eliminada.");
    }
  }
});

// 8. Búsqueda y filtros
search.addEventListener("input", renderPeople);

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach((filterButton) => {
      filterButton.classList.toggle("selected", filterButton === button);
    });

    renderPeople();
  });
});

// 9. Mostrar el directorio al iniciar la página.
renderPeople();

const board = document.querySelector("#board");
const filter = document.querySelector("#filter");
let tasks = [];

const columns = [
  ["todo", "Todo"],
  ["doing", "Doing"],
  ["done", "Done"]
];

async function load() {
  const response = await fetch("/api/tasks");
  tasks = await response.json();
  render();
}

function visible(task) {
  const term = filter.value.trim().toLowerCase();
  if (!term) return true;
  return task.text.toLowerCase().includes(term) || task.tags.some((tag) => tag.includes(term)) || (task.priority ?? "").toLowerCase().includes(term);
}

function render() {
  board.innerHTML = columns.map(([status, label]) => {
    const cards = tasks.filter((task) => task.status === status && visible(task)).map((task) => `
      <article class="task" draggable="true" data-id="${task.id}">
        <textarea aria-label="Task text">${task.text}</textarea>
        <footer>
          <span>${task.file}:${task.line}</span>
          ${task.priority ? `<b>@${task.priority}</b>` : ""}
        </footer>
      </article>
    `).join("");
    return `<section class="column" data-status="${status}"><h2>${label}</h2>${cards || "<p class='empty'>No tasks</p>"}</section>`;
  }).join("");

  board.querySelectorAll(".task").forEach((card) => {
    card.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", card.dataset.id);
    });
    card.querySelector("textarea").addEventListener("change", async (event) => {
      const task = tasks.find((item) => item.id === card.dataset.id);
      await save({ ...task, text: event.target.value });
    });
  });

  board.querySelectorAll(".column").forEach((column) => {
    column.addEventListener("dragover", (event) => event.preventDefault());
    column.addEventListener("drop", async (event) => {
      event.preventDefault();
      const task = tasks.find((item) => item.id === event.dataTransfer.getData("text/plain"));
      if (task) await save({ ...task, status: column.dataset.status });
    });
  });
}

async function save(task) {
  const response = await fetch("/api/tasks", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(task)
  });
  tasks = await response.json();
  render();
}

filter.addEventListener("input", render);
load().catch((error) => {
  board.innerHTML = `<section class="column"><h2>Unable to load tasks</h2><p>${error.message}</p></section>`;
});

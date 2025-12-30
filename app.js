const STORAGE_KEY = "simple_todos_v1";

/** @type {{id:string, title:string, done:boolean, createdAt:number}[]} */
let todos = load();
let filter = "all";

const els = {
  input: document.getElementById("todoInput"),
  addBtn: document.getElementById("addBtn"),
  list: document.getElementById("list"),
  empty: document.getElementById("empty"),
  count: document.getElementById("count"),
  clearDoneBtn: document.getElementById("clearDoneBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  pills: Array.from(document.querySelectorAll(".pill")),
};

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  });
}

function getFiltered() {
  if (filter === "active") return todos.filter((t) => !t.done);
  if (filter === "done") return todos.filter((t) => t.done);
  return todos;
}

function render() {
  const items = getFiltered();
  els.list.innerHTML = "";

  els.empty.style.display = items.length === 0 ? "block" : "none";

  for (const t of items) {
    const li = document.createElement("li");
    li.className = "item";
    li.dataset.id = t.id;

    const check = document.createElement("div");
    check.className = "check" + (t.done ? " done" : "");
    check.title = "Đánh dấu hoàn thành";
    check.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
    check.addEventListener("click", () => toggleDone(t.id));

    const text = document.createElement("div");
    text.className = "text";

    const title = document.createElement("p");
    title.className = "title" + (t.done ? " done" : "");
    title.textContent = t.title;
    title.title = "Double click để sửa";
    title.addEventListener("dblclick", () => editTodo(t.id));

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = "Tạo lúc " + formatTime(t.createdAt);

    text.appendChild(title);
    text.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.className = "secondary";
    editBtn.textContent = "Sửa";
    editBtn.addEventListener("click", () => editTodo(t.id));

    const delBtn = document.createElement("button");
    delBtn.className = "danger";
    delBtn.textContent = "Xóa";
    delBtn.addEventListener("click", () => deleteTodo(t.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(check);
    li.appendChild(text);
    li.appendChild(actions);

    els.list.appendChild(li);
  }

  const doneCount = todos.filter((t) => t.done).length;
  const activeCount = todos.length - doneCount;
  els.count.textContent = `Tổng: ${todos.length} • Chưa xong: ${activeCount} • Đã xong: ${doneCount}`;
}

function addTodo() {
  const title = els.input.value.trim();
  if (!title) return;

  todos.unshift({
    id: uid(),
    title,
    done: false,
    createdAt: Date.now(),
  });

  els.input.value = "";
  save();
  render();
}

function toggleDone(id) {
  const t = todos.find((x) => x.id === id);
  if (!t) return;
  t.done = !t.done;
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((x) => x.id !== id);
  save();
  render();
}

function editTodo(id) {
  const t = todos.find((x) => x.id === id);
  if (!t) return;

  const next = prompt("Sửa nội dung todo:", t.title);
  if (next === null) return;

  const trimmed = next.trim();
  if (!trimmed) return;

  t.title = trimmed;
  save();
  render();
}

function clearDone() {
  todos = todos.filter((t) => !t.done);
  save();
  render();
}

function clearAll() {
  const ok = confirm("Bạn có chắc muốn xóa TẤT CẢ todo không?");
  if (!ok) return;
  todos = [];
  save();
  render();
}

// Events
els.addBtn.addEventListener("click", addTodo);
els.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

els.clearDoneBtn.addEventListener("click", clearDone);
els.clearAllBtn.addEventListener("click", clearAll);

els.pills.forEach((p) => {
  p.addEventListener("click", () => {
    filter = p.dataset.filter;
    els.pills.forEach((x) => x.classList.toggle("active", x === p));
    render();
  });
});

// Initial render
render();

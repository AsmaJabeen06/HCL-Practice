import { loadTasks, saveTasks } from "./storage.js";

let tasks = loadTasks();
let editingId = null;

const $ = id => document.getElementById(id);
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
};
const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

const setMessage = (text, isError = false) => {
  $("taskMessage").textContent = text;
  $("taskMessage").style.color = isError ? "#b91c1c" : "#15803d";
};

const resetForm = () => {
  $("taskForm").reset();
  editingId = null;
  $("formTitle").textContent = "Add a task";
  $("saveTaskButton").textContent = "Add Task";
  $("cancelEdit").hidden = true;
};

const updateStats = () => {
  // Destructuring and reduce() calculate the task summary.
  const { total, completed } = tasks.reduce(
    (summary, task) => ({
      total: summary.total + 1,
      completed: summary.completed + Number(task.completed)
    }),
    { total: 0, completed: 0 }
  );
  $("totalCount").textContent = total;
  $("completedCount").textContent = completed;
  $("pendingCount").textContent = total - completed;
};

const renderTasks = () => {
  const search = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;

  // filter() creates the visible list without changing the original array.
  const visibleTasks = tasks.filter(({ title, completed }) => {
    const matchesText = title.toLowerCase().includes(search);
    const matchesStatus = status === "all" ||
      (status === "completed" && completed) ||
      (status === "pending" && !completed);
    return matchesText && matchesStatus;
  });

  const list = $("taskList");
  list.replaceChildren();
  $("visibleCount").textContent = `${visibleTasks.length} shown`;

  if (!visibleTasks.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = tasks.length ? "No tasks match your search or filter." : "No tasks yet. Add your first task above.";
    list.append(empty);
  }

  // map() turns task data into display elements.
  visibleTasks.map(task => {
    const item = document.createElement("article");
    item.className = `task${task.completed ? " completed" : ""}`;

    const details = document.createElement("div");
    const name = document.createElement("div");
    name.className = "task-name";
    name.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-details";
    meta.textContent = `${task.category} · ${task.priority} priority${task.dueDate ? ` · Due ${task.dueDate}` : ""}`;

    details.append(name, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.action = "toggle";
    toggle.dataset.id = task.id;
    toggle.textContent = task.completed ? "Mark pending" : "Complete";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit";
    edit.dataset.action = "edit";
    edit.dataset.id = task.id;
    edit.textContent = "Edit";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete";
    remove.dataset.action = "delete";
    remove.dataset.id = task.id;
    remove.textContent = "Delete";

    actions.append(toggle, edit, remove);
    item.append(details, actions);
    return item;
  }).forEach(element => list.append(element));

  updateStats();
};

export const initTasks = () => {
  $("taskForm").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("taskTitle").value.trim();
    const category = $("taskCategory").value;
    const priority = $("taskPriority").value;
    const dueDate = $("taskDueDate").value;

    if (!title || !category || !priority) {
      setMessage("Please complete the required fields.", true);
      return;
    }
    if (dueDate && dueDate < today()) {
      setMessage("Due date cannot be earlier than today.", true);
      return;
    }

    if (editingId) {
      tasks = tasks.map(task => task.id === editingId
        ? { ...task, title, category, priority, dueDate }
        : task
      );
      setMessage("Task updated successfully.");
    } else {
      // Spread syntax creates a new array with the new task.
      const newTask = { id: createId(), title, category, priority, dueDate, completed: false };
      tasks = [...tasks, newTask];
      setMessage("Task added successfully.");
    }

    saveTasks(tasks);
    resetForm();
    renderTasks();
  });

  $("taskList").addEventListener("click", event => {
    // One delegated click listener handles all task buttons.
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { action, id } = button.dataset;
    const selectedTask = tasks.find(task => task.id === id);
    if (!selectedTask) return;

    if (action === "toggle") {
      tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
      setMessage(selectedTask.completed ? "Task moved to pending." : "Task completed.");
    } else if (action === "edit") {
      const { title, category, priority, dueDate } = selectedTask;
      $("taskTitle").value = title;
      $("taskCategory").value = category;
      $("taskPriority").value = priority;
      $("taskDueDate").value = dueDate || "";
      editingId = id;
      $("formTitle").textContent = "Update task";
      $("saveTaskButton").textContent = "Save Changes";
      $("cancelEdit").hidden = false;
      $("taskTitle").focus();
      return;
    } else if (action === "delete") {
      if (!confirm(`Delete "${selectedTask.title}"?`)) return;
      tasks = tasks.filter(task => task.id !== id);
      if (editingId === id) resetForm();
      setMessage("Task deleted.");
    }

    saveTasks(tasks);
    renderTasks();
  });

  $("cancelEdit").addEventListener("click", () => {
    resetForm();
    setMessage("Edit cancelled.");
  });
  $("searchInput").addEventListener("input", renderTasks);
  $("statusFilter").addEventListener("change", renderTasks);
  renderTasks();
};
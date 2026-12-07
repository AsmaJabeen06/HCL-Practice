import { initTasks } from "./tasks.js";
import { initQuiz } from "./quiz.js";

// Tab switching uses event delegation on the navigation.
document.querySelector(".tabs").addEventListener("click", event => {
  const button = event.target.closest("button[data-tab]");
  if (!button) return;

  document.querySelectorAll(".tab").forEach(tab => tab.classList.remove("active"));
  document.querySelectorAll(".panel").forEach(panel => panel.classList.remove("active-panel"));

  button.classList.add("active");
  document.getElementById(button.dataset.tab).classList.add("active-panel");
});

initTasks();
initQuiz();
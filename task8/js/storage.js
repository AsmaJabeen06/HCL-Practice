const STORAGE_KEY = "day8CampusTasks";

// Read saved tasks safely from localStorage.
export const loadTasks = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

// Save the latest task array.
export const saveTasks = tasks => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};
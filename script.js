// وقتی صفحح لود شد 
window.addEventListener("DOMContentLoaded", () => {
  
  // گرفتن المنت های html 
  const themeToggle = document.getElementById("themeToggle");
  const taskInput = document.getElementById("taskInput");
  const addBtn = document.getElementById("addBtn");
  const searchInput = document.getElementById("searchInput");
  const totalCount = document.getElementById("totalCount");
  const completedCount = document.getElementById("completedCount");
  const pendingCount = document.getElementById("pendingCount");
  const taskList = document.getElementById("taskList");
  const toastContainer = document.getElementById("toastContainer");
  const filterSelect = document.querySelectorAll(".filterBtn");
  
  // گرفتن داده ها از لوکال استورج 
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  
 // نمایش تسک ها 
 function renderTasks(filter = "all") {
   
   // پاک کردن صفحه قبل از نمایش جدید 
   taskList.innerHTML = "";
   
   // تعیین لیست اولیه 
   let filteredTasks = tasks;
   
   // اعمال فیلتر انجام شده یا در انتظار 
   if(filter === "completed") filteredTasks = tasks.filter(t => t.completed);
   else if(filter === "pending") filteredTasks = tasks.filter(t => !t.completed);
   
   // جستجو در بین تسک ها 
   const searchTerm = searchInput.value.toLowerCase();
   filteredTasks = filteredTasks.filter(t => t.text.toLowerCase().includes(searchTerm));
   
   // نمایش تسک ها در صفحه 
   filteredTasks.forEach((task , index) => {
     const li = document.createElement("li");
     li.className = `list-group-item ${task.completed ?
     "completed" : ""}` ;
     li.setAttribute("draggable" , "true");
     li.dataset.index = index;
     
     // نوشتن محتوا و دکمه ها داخل هر لیست 
     li.innerHTML = `
     <span>${task.text}</span>
     
     <div class="task-actions">
     
     <button class="btn-complete" title="Done">
     <i class="bi ${task.completed ? "bi-check-circle-fill text-success" : "bi-circle"}"></i>
     </button>
     
     <button class="btn-edit" title="Edit">
     <i class="bi bi-pencil-square text-warning"></i>
     </button>
     
     <button class="btn-delete" title="Delete">
     <i class="bi bi-trash text-danger"></i>
     </button>
     
     </div>
     `;
     
     // اضافه کردن عملکرد برای دکمه ها 
     li.querySelector(".btn-complete").addEventListener("click" , () => toggleComplete(index));
     li.querySelector(".btn-edit").addEventListener("click" , () => editTask(index));
     li.querySelector(".btn-delete").addEventListener("click" , () => deleteTask(index));
     
     // Drag & Drop 
     li.addEventListener("dragstart" , handleDragStart);
     li.addEventListener("dragover" , handleDragOver);
     li.addEventListener("drop" , handleDrop);
     
     // اضافه کردن ایتم های ساخته شده به لیست 
     taskList.appendChild(li);
   });
   
   // به روز رسانی شمارنده ها و ذخیره تغییرات
   updateCounters();
   saveTasks();
 }
 
 // افزودن تسک 
function addTask() {
  let text = taskInput.value.trim();
  if(!text) {
    showToast("Task cannot be empty !" , "danger");
    return;
  }
  
  // اضافه کردن تکست به اخر تسک
  tasks.push({text, completed: false, date: new Date().toLocaleString() });
  taskInput.value = "";
  renderTasks();
  showToast("Task added successfully ✅", "success");
}

// تغییر وضعیت انجام تسک
function toggleComplete(index) {
  tasks[index].completed = !tasks[index].completed;
  renderTasks();
  showToast("Tasks status changed 🔁", "info");
}

// ویرایش تسک 
function editTask(index) {
  const newText = prompt("Edit task:", tasks[index].text);
  if(newText !== null && newText.trim() !== "") {
    tasks[index].text = newText.trim();
    renderTasks();
    showToast("Task edited ✏️", "warning");
  }
}

// حذف تسک 
function deleteTask(index) {
  if(confirm("Are you sure to delete ?")) {
    tasks.splice(index, 1);
    renderTasks();
    showToast("Task deleted 🗑️", "danger");
  }
}

// ذخیره در لوکال استورج 
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// تغییر تم 
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("bg-dark");
  document.body.classList.toggle("bg-light");
  const icon = themeToggle.querySelector("i");
  icon.classList.toggle("bi-moon-fill");
  icon.classList.toggle("bi-sun-fill");
  showToast("Theme changed 🎨", "secondary");
});

// فیلتر 
filterSelect.forEach(btn => {
  btn.addEventListener("click", (e) => {
    filterSelect.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderTasks(btn.dataset.filter);
  });
});

// جستجو 
searchInput.addEventListener("input", () => renderTasks());

// Enter 
taskInput.addEventListener("keypress", (e) => {
  if(e.key === "Enter") addTask();
});

// Drag & Drop 
let draggedIndex = null;

// لحظه ی گرفتن 
function handleDragStart(e) {
  draggedIndex = e.target.dataset.index;
}

// لحظه ی کشیدن 
function handleDragOver(e) {
  e.preventDefault();
}

// لحظه ی ول کردن 
function handleDrop(e) {
  const droppedIndex = e.target.closest("li").dataset.index;
  const draggedItem = tasks[draggedIndex];
  tasks.splice(draggedIndex, 1);
  tasks.splice(droppedIndex, 0, draggedItem);
  renderTasks();
}

// Toast notification 
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast align-items-center text-bg-${type} border-0 show`;
  toast.role = "alert";
  toast.innerHTML = `
  <div class="d-flex">
  <div class="toast-body">${message}</div>
  <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
  </div>
  `;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// به روزرسانی های Badge 
function updateCounters() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  
  totalCount.textContent = `Total : ${total}`;
  completedCount.textContent = `Done : ${completed}`;
  pendingCount.textContent = `Left : ${pending}`;
}

// شروع برنامه 
addBtn.addEventListener("click", addTask);
renderTasks();
});
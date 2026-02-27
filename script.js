const form = document.getElementById("task-form");
const titleInput = document.getElementById("title");
const typeSelect = document.getElementById("type");
const customTypeInput = document.getElementById("custom-type");
const deadlineInput = document.getElementById("deadline");
const taskList = document.getElementById("task-list");
const submitBtn = document.getElementById("submit-btn");

const filterAllBtn = document.getElementById("filter-all");
const filterActiveBtn = document.getElementById("filter-active");
const filterCompletedBtn = document.getElementById("filter-completed");

let todos = [];
let currentFilter = "all";
let editIndex = null;

/* =========================
   フィルターUI更新
========================= */
function updateFilterUI() {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.remove("active-filter");
  });

  if (currentFilter === "all") filterAllBtn.classList.add("active-filter");
  if (currentFilter === "active") filterActiveBtn.classList.add("active-filter");
  if (currentFilter === "completed") filterCompletedBtn.classList.add("active-filter");

  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;

  filterActiveBtn.innerHTML = `未完了 <span class="badge">${activeCount}</span>`;
  filterCompletedBtn.innerHTML = `完了 <span class="badge">${completedCount}</span>`;
  filterAllBtn.textContent = "すべて";
}

/* =========================
   タスク描画
========================= */
function renderTodos() {
  taskList.innerHTML = "";

  let filteredTodos = todos;

  if (currentFilter === "active") {
    filteredTodos = todos.filter(todo => !todo.completed);
  } else if (currentFilter === "completed") {
    filteredTodos = todos.filter(todo => todo.completed);
  }

  // 期限順ソート
  filteredTodos
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .forEach(function(todo) {

      const li = document.createElement("li");

      const today = new Date();
      const deadlineDate = new Date(todo.deadline);

      today.setHours(0,0,0,0);
      deadlineDate.setHours(0,0,0,0);

      const diffTime = deadlineDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let remainingText = "";
      let statusClass = "";

      if (diffDays < 0) {
        remainingText = "（期限切れ）";
        statusClass = "expired";
      } else {
        remainingText = diffDays === 0
          ? "（今日まで！）"
          : `（あと${diffDays}日）`;

        if (diffDays === 0) statusClass = "danger-0";
        else if (diffDays === 1) statusClass = "danger-1";
        else if (diffDays === 2) statusClass = "danger-2";
        else if (diffDays === 3) statusClass = "danger-3";
        else if (diffDays <= 7) statusClass = "danger-7";
        else statusClass = "normal";
      }

      /* ===== カードUI ===== */
      li.innerHTML = `
        <div class="task-header">
          <div>
            <span class="task-title">${todo.title}</span>
            （${todo.type}）
          </div>
          <input type="checkbox" ${todo.completed ? "checked" : ""}>
        </div>

        <div class="task-meta">
          締切：${todo.deadline}
          <span class="${statusClass}">${remainingText}</span>
        </div>

        <div class="task-actions">
          <button class="edit-btn">編集</button>
          <button class="delete-btn">削除</button>
        </div>
      `;

      if (todo.completed) li.classList.add("completed");

      /* ===== チェックボックス ===== */
      const checkbox = li.querySelector("input");
      checkbox.addEventListener("change", function () {
        todo.completed = checkbox.checked;
        localStorage.setItem("todos", JSON.stringify(todos));
        renderTodos();
      });

      /* ===== 編集 ===== */
      const editBtn = li.querySelector(".edit-btn");
      editBtn.onclick = function () {
        editIndex = todos.indexOf(todo);
        titleInput.value = todo.title;
        deadlineInput.value = todo.deadline;
        typeSelect.value = todo.type;
        submitBtn.textContent = "更新";
      };

      /* ===== 削除 ===== */
      const deleteBtn = li.querySelector(".delete-btn");
      deleteBtn.onclick = function () {
        todos.splice(todos.indexOf(todo), 1);
        localStorage.setItem("todos", JSON.stringify(todos));
        renderTodos();
      };

      taskList.appendChild(li);
    });

  updateFilterUI();
}

/* =========================
   追加・更新処理
========================= */
form.addEventListener("submit", function (e) {
  e.preventDefault();

  let typeValue = typeSelect.value;
  if (typeValue === "その他") typeValue = customTypeInput.value;

  if (!titleInput.value || !typeValue || !deadlineInput.value) {
    alert("全部入力してね！");
    return;
  }

  if (editIndex === null) {
    todos.push({
      title: titleInput.value,
      type: typeValue,
      deadline: deadlineInput.value,
      completed: false
    });
  } else {
    todos[editIndex] = {
      ...todos[editIndex],
      title: titleInput.value,
      type: typeValue,
      deadline: deadlineInput.value
    };
    editIndex = null;
    submitBtn.textContent = "追加";
  }

  localStorage.setItem("todos", JSON.stringify(todos));
  renderTodos();
  form.reset();
  customTypeInput.style.display = "none";
});

/* =========================
   種類「その他」対応
========================= */
typeSelect.addEventListener("change", function () {
  customTypeInput.style.display =
    typeSelect.value === "その他" ? "inline" : "none";
});

/* =========================
   フィルター切替
========================= */
filterAllBtn.onclick = () => {
  currentFilter = "all";
  renderTodos();
};

filterActiveBtn.onclick = () => {
  currentFilter = "active";
  renderTodos();
};

filterCompletedBtn.onclick = () => {
  currentFilter = "completed";
  renderTodos();
};

/* =========================
   初期読み込み
========================= */
window.addEventListener("load", function () {
  const savedTodos = localStorage.getItem("todos");
  if (savedTodos) todos = JSON.parse(savedTodos);
  renderTodos();
});
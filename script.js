const board = document.getElementById('board');
const addColumnBtn = document.getElementById('addColumnBtn');
const newColumnName = document.getElementById('newColumnName');

let columns = JSON.parse(localStorage.getItem('columns')) || ["A Fazer", "Em Progresso", "Concluído"];
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

renderBoard();

// Adicionar nova coluna
addColumnBtn.addEventListener('click', () => {
  const name = newColumnName.value.trim();
  if (!name || columns.includes(name)) return;
  columns.push(name);
  saveData();
  renderBoard();
  newColumnName.value = "";
});

// Renderizar quadro
function renderBoard() {
  board.innerHTML = "";
  columns.forEach(col => {
    const columnEl = document.createElement('div');
    columnEl.classList.add('column');
    columnEl.dataset.name = col;

    columnEl.innerHTML = `
      <h2>${col} <button data-remove="${col}" title="Remover coluna">✖</button></h2>
      <div class="task-list" data-column="${col}"></div>
      <button class="add-task-btn" data-column="${col}">+ Adicionar tarefa</button>
    `;

    const taskList = columnEl.querySelector('.task-list');
    tasks.filter(t => t.status === col).forEach(task => {
      const taskEl = document.createElement('div');
      taskEl.classList.add('task');
      taskEl.draggable = true;
      taskEl.dataset.id = task.id;

      taskEl.innerHTML = `
        <div class="task-buttons">
          <button class="edit-task" title="Editar">✏️</button>
          <button class="delete-task" title="Excluir">🗑️</button>
        </div>
        <strong>${task.title}</strong>
        ${task.desc ? `<p>${task.desc}</p>` : ""}
      `;

      taskList.appendChild(taskEl);
    });

    board.appendChild(columnEl);
  });

  enableAddTask();
  enableTaskActions();
  enableDragAndDrop();
  enableColumnRemoval();
}

// Adicionar tarefa
function enableAddTask() {
  document.querySelectorAll('.add-task-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const column = btn.dataset.column;
      const title = prompt("Título da tarefa:");
      if (!title) return;
      const desc = prompt("Descrição (opcional):") || "";
      const newTask = { id: Date.now(), title, desc, status: column };
      tasks.push(newTask);
      saveData();
      renderBoard();
    });
  });
}

// Editar e excluir tarefas
function enableTaskActions() {
  document.querySelectorAll('.edit-task').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation(); // evita arrastar ou cliques duplos
      const id = e.target.closest('.task').dataset.id;
      const task = tasks.find(t => t.id == id);
      if (!task) return;

      const newTitle = prompt("Novo título da tarefa:", task.title);
      if (newTitle === null) return; // cancelou
      const newDesc = prompt("Nova descrição:", task.desc || "");

      task.title = newTitle.trim() || task.title;
      task.desc = newDesc.trim();
      saveData();
      renderBoard();
    });
  });

  document.querySelectorAll('.delete-task').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = e.target.closest('.task').dataset.id;
      const task = tasks.find(t => t.id == id);
      if (confirm(`Excluir a tarefa "${task.title}"?`)) {
        tasks = tasks.filter(t => t.id != id);
        saveData();
        renderBoard();
      }
    });
  });
}

// Remover coluna
function enableColumnRemoval() {
  document.querySelectorAll('button[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      const col = btn.dataset.remove;
      if (!confirm(`Remover a coluna "${col}" e todas as suas tarefas?`)) return;
      columns = columns.filter(c => c !== col);
      tasks = tasks.filter(t => t.status !== col);
      saveData();
      renderBoard();
    });
  });
}

// Drag and Drop
function enableDragAndDrop() {
  const draggables = document.querySelectorAll('.task');
  draggables.forEach(task => {
    task.addEventListener('dragstart', () => task.classList.add('dragging'));
    task.addEventListener('dragend', () => task.classList.remove('dragging'));
  });

  const lists = document.querySelectorAll('.task-list');
  lists.forEach(list => {
    list.addEventListener('dragover', e => {
      e.preventDefault();
      const dragging = document.querySelector('.dragging');
      if (dragging) list.appendChild(dragging);
    });

    list.addEventListener('drop', () => {
      const dragging = document.querySelector('.dragging');
      if (!dragging) return;
      const id = dragging.dataset.id;
      const columnName = list.dataset.column;
      const task = tasks.find(t => t.id == id);
      if (task) {
        task.status = columnName;
        saveData();
      }
    });
  });
}

// Salvar dados
function saveData() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  localStorage.setItem('columns', JSON.stringify(columns));
}

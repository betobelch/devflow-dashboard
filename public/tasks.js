/**
 * DevFlow - Tasks Page JavaScript
 */

let taskToDelete = null;
let currentView = 'list';

document.addEventListener('DOMContentLoaded', () => {
  AppState.load();
  initTasksPage();
  setupTaskEventListeners();
});

function initTasksPage() {
  populateProjectFilter();
  renderTasks();
  updateTaskStats();
}

function updateTaskStats() {
  const total = AppState.tasks.length;
  const pending = AppState.tasks.filter(t => !t.completed && t.status !== 'done').length;
  const completed = AppState.tasks.filter(t => t.completed || t.status === 'done').length;
  const highPriority = AppState.tasks.filter(t => t.priority === 'alta' && !t.completed).length;
  
  document.getElementById('totalTasks').textContent = total;
  document.getElementById('pendingTasks').textContent = pending;
  document.getElementById('completedTasks').textContent = completed;
  document.getElementById('highPriorityTasks').textContent = highPriority;
}

function populateProjectFilter() {
  const filter = document.getElementById('filterProject');
  const taskProjectSelect = document.getElementById('taskProject');
  
  const options = AppState.projects.map(p => 
    `<option value="${p.id}">${escapeHtml(p.name)}</option>`
  ).join('');
  
  filter.innerHTML = `<option value="all">Todos projetos</option>${options}`;
  taskProjectSelect.innerHTML = options || '<option value="">Nenhum projeto</option>';
}

function renderTasks() {
  if (currentView === 'list') {
    renderTasksList();
  } else {
    renderKanban();
  }
}

function renderTasksList(priorityFilter = 'all', projectFilter = 'all', searchTerm = '') {
  const container = document.getElementById('tasksList');
  
  let filteredTasks = [...AppState.tasks];
  
  // Apply filters
  if (priorityFilter !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.priority === priorityFilter);
  }
  
  if (projectFilter !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.projectId === parseInt(projectFilter));
  }
  
  if (searchTerm) {
    filteredTasks = filteredTasks.filter(t => 
      t.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  
  // Sort: incomplete first, then by priority
  filteredTasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const priorityOrder = { 'alta': 0, 'media': 1, 'baixa': 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
  
  if (filteredTasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state-large">
        <div class="empty-state-icon">✅</div>
        <h3>Nenhuma tarefa encontrada</h3>
        <p>Adicione uma nova tarefa para começar</p>
        <button class="btn-primary" onclick="Modals.open('taskModal')">+ Nova Tarefa</button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = filteredTasks.map(task => {
    const project = AppState.projects.find(p => p.id === task.projectId);
    const projectColor = project?.color || '#6366f1';
    const isCompleted = task.completed || task.status === 'done';
    
    return `
      <div class="task-item ${isCompleted ? 'completed' : ''}" data-id="${task.id}">
        <div class="task-checkbox ${isCompleted ? 'checked' : ''}" 
             onclick="toggleTaskComplete(${task.id})"
             style="border-color: ${isCompleted ? '#22c55e' : projectColor}">
        </div>
        <div class="task-content">
          <div class="task-header">
            <span class="task-name ${isCompleted ? 'completed' : ''}">${escapeHtml(task.name)}</span>
            <div class="task-badges">
              <span class="priority-badge priority-${task.priority}">${formatPriority(task.priority)}</span>
              ${task.dueDate ? `<span class="due-date ${isOverdue(task.dueDate) ? 'overdue' : ''}">📅 ${formatDate(task.dueDate)}</span>` : ''}
            </div>
          </div>
          ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
          <div class="task-meta">
            <span class="task-project" style="color: ${projectColor}">
              📁 ${project ? escapeHtml(project.name) : 'Sem projeto'}
            </span>
          </div>
        </div>
        <div class="task-actions">
          <button class="action-btn" onclick="editTask(${task.id})" title="Editar">✏️</button>
          <button class="action-btn delete" onclick="confirmDeleteTask(${task.id})" title="Remover">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderKanban() {
  const todoContainer = document.getElementById('todoTasks');
  const inProgressContainer = document.getElementById('inProgressTasks');
  const doneContainer = document.getElementById('doneTasks');
  
  const todoTasks = AppState.tasks.filter(t => !t.completed && t.status !== 'in-progress' && t.status !== 'done');
  const inProgressTasks = AppState.tasks.filter(t => !t.completed && t.status === 'in-progress');
  const doneTasks = AppState.tasks.filter(t => t.completed || t.status === 'done');
  
  document.getElementById('todoCount').textContent = todoTasks.length;
  document.getElementById('inProgressCount').textContent = inProgressTasks.length;
  document.getElementById('doneCount').textContent = doneTasks.length;
  
  const renderKanbanCard = (task) => {
    const project = AppState.projects.find(p => p.id === task.projectId);
    const projectColor = project?.color || '#6366f1';
    
    return `
      <div class="kanban-card" data-id="${task.id}">
        <div class="kanban-card-header">
          <span class="priority-dot priority-${task.priority}"></span>
          <span class="kanban-task-name">${escapeHtml(task.name)}</span>
        </div>
        ${task.description ? `<p class="kanban-description">${escapeHtml(task.description)}</p>` : ''}
        <div class="kanban-card-footer">
          <span class="kanban-project" style="color: ${projectColor}">
            ${project ? escapeHtml(project.name) : 'Sem projeto'}
          </span>
          ${task.dueDate ? `<span class="kanban-date">📅 ${formatDate(task.dueDate)}</span>` : ''}
        </div>
        <div class="kanban-actions">
          <button class="action-btn-sm" onclick="editTask(${task.id})">✏️</button>
          <button class="action-btn-sm" onclick="confirmDeleteTask(${task.id})">🗑️</button>
        </div>
      </div>
    `;
  };
  
  todoContainer.innerHTML = todoTasks.length ? todoTasks.map(renderKanbanCard).join('') : '<p class="empty-column">Nenhuma tarefa</p>';
  inProgressContainer.innerHTML = inProgressTasks.length ? inProgressTasks.map(renderKanbanCard).join('') : '<p class="empty-column">Nenhuma tarefa</p>';
  doneContainer.innerHTML = doneTasks.length ? doneTasks.map(renderKanbanCard).join('') : '<p class="empty-column">Nenhuma tarefa</p>';
}

function setupTaskEventListeners() {
  // Add Task Button
  document.getElementById('addTaskBtn').addEventListener('click', () => {
    resetTaskForm();
    document.getElementById('taskModalTitle').textContent = 'Nova Tarefa';
    Modals.open('taskModal');
  });
  
  // Filter by priority
  document.getElementById('filterPriority').addEventListener('change', applyFilters);
  
  // Filter by project
  document.getElementById('filterProject').addEventListener('change', applyFilters);
  
  // Search tasks
  document.getElementById('searchTasks').addEventListener('input', applyFilters);
  
  // View toggle
  document.getElementById('listViewBtn').addEventListener('click', () => {
    currentView = 'list';
    document.getElementById('listViewBtn').classList.add('active');
    document.getElementById('kanbanViewBtn').classList.remove('active');
    document.getElementById('tasksListView').classList.remove('hidden');
    document.getElementById('tasksKanbanView').classList.add('hidden');
    renderTasks();
  });
  
  document.getElementById('kanbanViewBtn').addEventListener('click', () => {
    currentView = 'kanban';
    document.getElementById('kanbanViewBtn').classList.add('active');
    document.getElementById('listViewBtn').classList.remove('active');
    document.getElementById('tasksKanbanView').classList.remove('hidden');
    document.getElementById('tasksListView').classList.add('hidden');
    renderTasks();
  });
  
  // Task Form
  document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveTask();
  });
  
  // Confirm Delete
  document.getElementById('confirmDeleteTask').addEventListener('click', () => {
    if (taskToDelete) {
      AppState.removeTask(taskToDelete);
      taskToDelete = null;
      Modals.close('deleteTaskModal');
      renderTasks();
      updateTaskStats();
      showNotification('Tarefa excluída!', '🗑️');
    }
  });
  
  // Close modals
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      Modals.close(btn.dataset.close);
    });
  });
  
  // Close modal on backdrop click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        Modals.closeAll();
      }
    });
  });
  
  // Menu toggle
  setupMenuToggle();
  
  // Notifications
  setupNotifications();
  
  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Deseja realmente sair?')) {
      localStorage.removeItem('devflow_user');
      sessionStorage.removeItem('devflow_user');
      window.location.href = 'login.html';
    }
  });
}

function applyFilters() {
  const priority = document.getElementById('filterPriority').value;
  const project = document.getElementById('filterProject').value;
  const search = document.getElementById('searchTasks').value;
  renderTasksList(priority, project, search);
}

function resetTaskForm() {
  document.getElementById('taskForm').reset();
  document.getElementById('taskId').value = '';
  populateProjectFilter();
}

function editTask(id) {
  const task = AppState.tasks.find(t => t.id === id);
  if (!task) return;
  
  document.getElementById('taskModalTitle').textContent = 'Editar Tarefa';
  document.getElementById('taskId').value = task.id;
  document.getElementById('taskName').value = task.name;
  document.getElementById('taskDescription').value = task.description || '';
  document.getElementById('taskProject').value = task.projectId;
  document.getElementById('taskPriority').value = task.priority;
  document.getElementById('taskDueDate').value = task.dueDate || '';
  document.getElementById('taskStatus').value = task.status || 'todo';
  
  Modals.open('taskModal');
}

function saveTask() {
  const id = document.getElementById('taskId').value;
  const name = document.getElementById('taskName').value.trim();
  const description = document.getElementById('taskDescription').value.trim();
  const projectId = parseInt(document.getElementById('taskProject').value);
  const priority = document.getElementById('taskPriority').value;
  const dueDate = document.getElementById('taskDueDate').value;
  const status = document.getElementById('taskStatus').value;
  
  if (!name || !projectId) return;
  
  const taskData = { 
    name, 
    description, 
    projectId, 
    priority, 
    dueDate, 
    status,
    completed: status === 'done'
  };
  
  if (id) {
    const index = AppState.tasks.findIndex(t => t.id === parseInt(id));
    if (index !== -1) {
      AppState.tasks[index] = { ...AppState.tasks[index], ...taskData };
      AppState.save();
    }
    showNotification('Tarefa atualizada!', '✏️');
  } else {
    AppState.addTask(taskData);
    showNotification('Tarefa criada!', '✅');
  }
  
  Modals.close('taskModal');
  renderTasks();
  updateTaskStats();
}

function toggleTaskComplete(id) {
  const task = AppState.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    task.status = task.completed ? 'done' : 'todo';
    AppState.save();
    renderTasks();
    updateTaskStats();
  }
}

function confirmDeleteTask(id) {
  taskToDelete = id;
  Modals.open('deleteTaskModal');
}

// Helper functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatPriority(priority) {
  const map = { 'alta': 'Alta', 'media': 'Média', 'baixa': 'Baixa' };
  return map[priority] || priority;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

function setupMenuToggle() {
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.querySelector('.sidebar');
  
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
  });
  
  document.querySelector('.main-content').addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('active');
    }
  });
}

function setupNotifications() {
  const notificationBtn = document.getElementById('notificationBtn');
  const notificationPanel = document.getElementById('notificationPanel');
  
  notificationBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notificationPanel.classList.toggle('active');
  });
  
  document.addEventListener('click', (e) => {
    if (!notificationPanel.contains(e.target) && e.target !== notificationBtn) {
      notificationPanel.classList.remove('active');
    }
  });
  
  document.getElementById('clearNotifications').addEventListener('click', () => {
    document.getElementById('notificationList').innerHTML = `
      <div class="notification-item">
        <span class="notification-icon">✨</span>
        <div class="notification-content">
          <p>Nenhuma notificação</p>
          <span class="notification-time">Agora</span>
        </div>
      </div>
    `;
    document.querySelector('.notification-badge').textContent = '0';
  });
}

function showNotification(message, icon = '🔔') {
  const list = document.getElementById('notificationList');
  const notification = document.createElement('div');
  notification.className = 'notification-item';
  notification.innerHTML = `
    <span class="notification-icon">${icon}</span>
    <div class="notification-content">
      <p>${message}</p>
      <span class="notification-time">Agora</span>
    </div>
  `;
  list.insertBefore(notification, list.firstChild);
  
  const badge = document.querySelector('.notification-badge');
  const currentCount = parseInt(badge.textContent) || 0;
  badge.textContent = currentCount + 1;
}

// Make functions global
window.editTask = editTask;
window.confirmDeleteTask = confirmDeleteTask;
window.toggleTaskComplete = toggleTaskComplete;

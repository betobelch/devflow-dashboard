/**
 * DevFlow - Dashboard Page JavaScript (Enhanced)
 * Dynamic stats, charts, search, quick actions
 */

document.addEventListener('DOMContentLoaded', () => {
  AppState.load();
  initDashboard();
  setupDashboardEventListeners();
});

function initDashboard() {
  UI.render();
  renderDynamicChart();
  updateLiveStats();
}

function updateLiveStats() {
  const stats = AppState.getStats();
  document.getElementById('projectsCount').textContent = stats.activeProjects;
  document.getElementById('tasksCount').textContent = stats.pendingTasks;
  document.getElementById('progressValue').textContent = stats.totalProgress + '%';
  document.getElementById('completedCount').textContent = stats.completedTasks;
}

function renderDynamicChart() {
  // Group tasks by day of week
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  
  const weeklyActivity = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + i);
    // Count tasks created/modified this week per day
    const dayActivity = AppState.tasks.filter(task => {
      const taskDate = new Date(task.createdAt || task.updatedAt || today);
      return taskDate.toDateString() === day.toDateString();
    }).length;
    weeklyActivity.push({ day: day.toLocaleDateString('pt-BR', { weekday: 'short' }), value: dayActivity });
  }
  
  const chart = document.getElementById('chart');
  chart.innerHTML = weeklyActivity.map((dayData, i) => `
    <div class="chart-bar" style="--height: ${Math.min(dayData.value * 10, 90)}%;" 
         data-day="${dayData.day}" data-value="${dayData.value}">
    </div>
  `).join('');
}

function setupDashboardEventListeners() {
  // Live search for projects/tasks
  const searchInput = document.getElementById('searchInput') || createGlobalSearch();
  searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    filterDashboard(term);
  });
  
  // Add Project/Task buttons
  document.getElementById('addProjectBtn').addEventListener('click', () => {
    window.location.href = 'projects.html'; // Navigate to full editor
  });
  
  document.getElementById('addTaskBtn').addEventListener('click', () => {
    window.location.href = 'tasks.html';
  });
  
  // Quick complete task (double-click)
  document.getElementById('tasksList').addEventListener('dblclick', (e) => {
    if (e.target.closest('.list-item[data-id]')) {
      const id = parseInt(e.target.closest('.list-item').dataset.id);
      Actions.toggleTask(id);
      UI.render();
      updateLiveStats();
    }
  });
  
  // Auto-save on changes
  setInterval(() => {
    AppState.save();
    renderDynamicChart();
  }, 30000); // 30s debounce
  
  // Check for overdue tasks
  checkOverdueAlerts();
}

function createGlobalSearch() {
  // Add search bar if not present (for dashboard)
  const topbarRight = document.querySelector('.topbar-right');
  const searchBar = document.createElement('div');
  searchBar.className = 'search-bar';
  searchBar.innerHTML = `
    <span class="search-icon">🔍</span>
    <input type="text" id="searchInput" placeholder="Buscar projetos ou tarefas...">
  `;
  topbarRight.insertAdjacentElement('afterbegin', searchBar);
  return document.getElementById('searchInput');
}

function filterDashboard(searchTerm) {
  // Filter projects list
  const projectsContainer = document.getElementById('projectsList');
  const projectItems = projectsContainer.querySelectorAll('.list-item');
  projectItems.forEach(item => {
    const name = item.querySelector('.item-name').textContent.toLowerCase();
    item.style.display = name.includes(searchTerm) ? 'flex' : 'none';
  });
  
  // Filter tasks list
  const tasksContainer = document.getElementById('tasksList');
  const taskItems = tasksContainer.querySelectorAll('.list-item');
  taskItems.forEach(item => {
    const name = item.querySelector('.item-name').textContent.toLowerCase();
    item.style.display = name.includes(searchTerm) ? 'flex' : 'none';
  });
}

function checkOverdueAlerts() {
  const overdueTasks = AppState.tasks.filter(task => 
    task.dueDate && !task.completed && new Date(task.dueDate) < new Date()
  );
  
  if (overdueTasks.length > 0) {
    showNotification(`Você tem ${overdueTasks.length} tarefa(s) atrasada(s)!`, '⚠️');
  }
  
  // Check every hour
  setTimeout(checkOverdueAlerts, 3600000);
}

// Global functions (enhance Actions)
Actions.quickAddProject = (name) => {
  const project = AppState.addProject({ name, status: 'planejando', progress: 0 });
  UI.render();
  showNotification(`Projeto "${name}" criado rapidamente!`, '📁');
  return project;
};

Actions.quickAddTask = (name, projectId) => {
  const task = AppState.addTask({ name, projectId, priority: 'media' });
  UI.render();
  showNotification(`Tarefa "${name}" criada!`, '✅');
  return task;
};

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) {
    switch(e.key) {
      case 'p': // Ctrl+P = New Project
        e.preventDefault();
        Actions.quickAddProject(prompt('Nome do projeto:'));
        break;
      case 't': // Ctrl+T = New Task
        e.preventDefault();
        const projectId = prompt('ID do projeto:');
        if (projectId) Actions.quickAddTask(prompt('Nome da tarefa:'), parseInt(projectId));
        break;
    }
  }
});

// Make dashboard functions global
window.initDashboard = initDashboard;

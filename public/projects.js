/**
 * DevFlow - Projects Page JavaScript
 */

let projectToDelete = null;

document.addEventListener('DOMContentLoaded', () => {
  AppState.load();
  initProjectsPage();
  setupEventListeners();
});

function initProjectsPage() {
  renderProjectsGrid();
  updateProjectStats();
}

function updateProjectStats() {
  const total = AppState.projects.length;
  const active = AppState.projects.filter(p => p.status !== 'concluido').length;
  const completed = AppState.projects.filter(p => p.status === 'concluido').length;
  
  document.getElementById('totalProjects').textContent = total;
  document.getElementById('activeProjects').textContent = active;
  document.getElementById('completedProjects').textContent = completed;
}

function renderProjectsGrid(filter = 'all', searchTerm = '') {
  const container = document.getElementById('projectsGrid');
  
  let filteredProjects = AppState.projects;
  
  // Apply status filter
  if (filter !== 'all') {
    filteredProjects = filteredProjects.filter(p => p.status === filter);
  }
  
  // Apply search filter
  if (searchTerm) {
    filteredProjects = filteredProjects.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
  
  if (filteredProjects.length === 0) {
    container.innerHTML = `
      <div class="empty-state-large">
        <div class="empty-state-icon">📁</div>
        <h3>Nenhum projeto encontrado</h3>
        <p>Crie um novo projeto para começar</p>
        <button class="btn-primary" onclick="Modals.open('projectModal')">+ Novo Projeto</button>
      </div>
    `;
    return;
  }
  
  container.innerHTML = filteredProjects.map(project => {
    const projectTasks = AppState.tasks.filter(t => t.projectId === project.id);
    const completedTasks = projectTasks.filter(t => t.completed).length;
    const color = project.color || '#6366f1';
    
    return `
      <div class="project-card" data-id="${project.id}">
        <div class="project-card-header" style="border-color: ${color}">
          <div class="project-color" style="background: ${color}"></div>
          <h3 class="project-name">${escapeHtml(project.name)}</h3>
          <div class="project-actions">
            <button class="action-btn" onclick="editProject(${project.id})" title="Editar">
              ✏️
            </button>
            <button class="action-btn delete" onclick="confirmDeleteProject(${project.id})" title="Remover">
              🗑️
            </button>
          </div>
        </div>
        <div class="project-card-body">
          ${project.description ? `<p class="project-description">${escapeHtml(project.description)}</p>` : ''}
          <div class="project-meta">
            <span class="status-badge status-${project.status}">
              ${formatStatus(project.status)}
            </span>
            ${project.deadline ? `<span class="deadline">📅 ${formatDate(project.deadline)}</span>` : ''}
          </div>
          <div class="project-progress">
            <div class="progress-header">
              <span>Progresso</span>
              <span>${project.progress}%</span>
            </div>
            <div class="progress-bar-lg">
              <div class="progress-fill" style="width: ${project.progress}%; background: ${color}"></div>
            </div>
          </div>
          <div class="project-tasks-count">
            <span>✅ ${completedTasks}/${projectTasks.length} tarefas</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setupEventListeners() {
  // Add Project Button
  document.getElementById('addProjectBtn').addEventListener('click', () => {
    resetProjectForm();
    document.getElementById('modalTitle').textContent = 'Novo Projeto';
    Modals.open('projectModal');
  });
  
  // Filter by status
  document.getElementById('filterStatus').addEventListener('change', (e) => {
    const searchTerm = document.getElementById('searchProjects').value;
    renderProjectsGrid(e.target.value, searchTerm);
  });
  
  // Search projects
  document.getElementById('searchProjects').addEventListener('input', (e) => {
    const filter = document.getElementById('filterStatus').value;
    renderProjectsGrid(filter, e.target.value);
  });
  
  // Project Form
  document.getElementById('projectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveProject();
  });
  
  // Color picker
  document.querySelectorAll('.color-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-option').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('projectColor').value = btn.dataset.color;
    });
  });
  
  // Confirm Delete
  document.getElementById('confirmDelete').addEventListener('click', () => {
    if (projectToDelete) {
      AppState.removeProject(projectToDelete);
      projectToDelete = null;
      Modals.close('deleteModal');
      renderProjectsGrid();
      updateProjectStats();
      showNotification('Projeto excluído com sucesso!', '🗑️');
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

function resetProjectForm() {
  document.getElementById('projectForm').reset();
  document.getElementById('projectId').value = '';
  document.getElementById('projectColor').value = '#6366f1';
  document.querySelectorAll('.color-option').forEach(b => b.classList.remove('active'));
  document.querySelector('.color-option[data-color="#6366f1"]').classList.add('active');
}

function editProject(id) {
  const project = AppState.projects.find(p => p.id === id);
  if (!project) return;
  
  document.getElementById('modalTitle').textContent = 'Editar Projeto';
  document.getElementById('projectId').value = project.id;
  document.getElementById('projectName').value = project.name;
  document.getElementById('projectStatus').value = project.status;
  document.getElementById('projectDescription').value = project.description || '';
  document.getElementById('projectProgress').value = project.progress;
  document.getElementById('projectDeadline').value = project.deadline || '';
  
  const color = project.color || '#6366f1';
  document.getElementById('projectColor').value = color;
  document.querySelectorAll('.color-option').forEach(b => {
    b.classList.toggle('active', b.dataset.color === color);
  });
  
  Modals.open('projectModal');
}

function saveProject() {
  const id = document.getElementById('projectId').value;
  const name = document.getElementById('projectName').value.trim();
  const status = document.getElementById('projectStatus').value;
  const description = document.getElementById('projectDescription').value.trim();
  const progress = parseInt(document.getElementById('projectProgress').value) || 0;
  const deadline = document.getElementById('projectDeadline').value;
  const color = document.getElementById('projectColor').value;
  
  if (!name) return;
  
  const projectData = { name, status, description, progress, deadline, color };
  
  if (id) {
    // Update existing
    AppState.updateProject(parseInt(id), projectData);
    showNotification('Projeto atualizado!', '✏️');
  } else {
    // Create new
    AppState.addProject(projectData);
    showNotification('Projeto criado!', '📁');
  }
  
  Modals.close('projectModal');
  renderProjectsGrid();
  updateProjectStats();
}

function confirmDeleteProject(id) {
  projectToDelete = id;
  Modals.open('deleteModal');
}

// Helper functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatStatus(status) {
  const statusMap = {
    'em-andamento': 'Em Andamento',
    'planejando': 'Planejando',
    'concluido': 'Concluído'
  };
  return statusMap[status] || status;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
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
window.editProject = editProject;
window.confirmDeleteProject = confirmDeleteProject;

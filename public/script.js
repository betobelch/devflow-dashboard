/**
 * DevFlow Dashboard - JavaScript
 * Sistema de gerenciamento de projetos e tarefas
 */

// ========================================
// Estado da Aplicação (Data)
// ========================================

const AppState = {
  projects: [],
  tasks: [],
  
  // Carregar dados do localStorage
  load() {
    const savedProjects = localStorage.getItem('devflow_projects');
    const savedTasks = localStorage.getItem('devflow_tasks');
    
    if (savedProjects) {
      this.projects = JSON.parse(savedProjects);
    } else {
      // Dados iniciais de exemplo
      this.projects = [
        { id: 1, name: 'Website Redesign', status: 'em-andamento', progress: 65 },
        { id: 2, name: 'App Mobile', status: 'planejando', progress: 20 },
        { id: 3, name: 'API Backend', status: 'em-andamento', progress: 80 }
      ];
    }
    
    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks);
    } else {
      // Tarefas iniciais de exemplo
      this.tasks = [
        { id: 1, name: 'Criar layout homepage', projectId: 1, priority: 'alta', completed: false },
        { id: 2, name: 'Implementar autenticação', projectId: 3, priority: 'alta', completed: false },
        { id: 3, name: 'Design do dashboard', projectId: 1, priority: 'media', completed: true },
        { id: 4, name: 'Definir features do MVP', projectId: 2, priority: 'alta', completed: false }
      ];
    }
    
    this.save();
  },
  
  // Salvar dados no localStorage
  save() {
    localStorage.setItem('devflow_projects', JSON.stringify(this.projects));
    localStorage.setItem('devflow_tasks', JSON.stringify(this.tasks));
  },
  
  // Gerar novo ID
  generateId(array) {
    return array.length > 0 ? Math.max(...array.map(item => item.id)) + 1 : 1;
  },
  
  // CRUD Projetos
  addProject(project) {
    const newProject = {
      id: this.generateId(this.projects),
      ...project
    };
    this.projects.push(newProject);
    this.save();
    return newProject;
  },
  
  removeProject(id) {
    this.projects = this.projects.filter(p => p.id !== id);
    this.tasks = this.tasks.filter(t => t.projectId !== id);
    this.save();
  },
  
  updateProject(id, updates) {
    const index = this.projects.findIndex(p => p.id === id);
    if (index !== -1) {
      this.projects[index] = { ...this.projects[index], ...updates };
      this.save();
    }
  },
  
  // CRUD Tarefas
  addTask(task) {
    const newTask = {
      id: this.generateId(this.tasks),
      completed: false,
      ...task
    };
    this.tasks.push(newTask);
    this.save();
    return newTask;
  },
  
  removeTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.save();
  },
  
  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.save();
    }
  },
  
  // Estatísticas
  getStats() {
    const activeProjects = this.projects.filter(p => p.status !== 'concluido').length;
    const pendingTasks = this.tasks.filter(t => !t.completed).length;
    const completedTasks = this.tasks.filter(t => t.completed).length;
    const totalProgress = this.projects.length > 0 
      ? Math.round(this.projects.reduce((acc, p) => acc + p.progress, 0) / this.projects.length)
      : 0;
    
    return {
      activeProjects,
      pendingTasks,
      completedTasks,
      totalProgress
    };
  },
  
  getProjectName(projectId) {
    const project = this.projects.find(p => p.id === projectId);
    return project ? project.name : 'Sem projeto';
  }
};

// ========================================
// Funções de Renderização (UI)
// ========================================

// Liga um evento só se o elemento existir: o mesmo script roda em páginas
// com elementos diferentes (dashboard, projetos, tarefas, configurações).
const on = (id, event, handler) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, handler);
};

const UI = {
  // Atualizar estatísticas
  updateStats() {
    const stats = AppState.getStats();
    // Os cartões de estatística só existem no dashboard; nas outras páginas, não faz nada.
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText('projectsCount', stats.activeProjects);
    setText('tasksCount', stats.pendingTasks);
    setText('progressValue', stats.totalProgress + '%');
    setText('completedCount', stats.completedTasks);
  },
  
  // Renderizar lista de projetos
  renderProjects() {
    const container = document.getElementById('projectsList');
    if (!container) return;
    
    if (AppState.projects.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📁</div>
          <p class="empty-state-text">Nenhum projeto ainda. Crie seu primeiro projeto!</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = AppState.projects.map(project => `
      <div class="list-item" data-id="${project.id}">
        <div class="item-info">
          <div class="item-content">
            <div class="item-name">${this.escapeHtml(project.name)}</div>
            <div class="item-meta">
              <span class="status-badge status-${project.status}">
                ${this.formatStatus(project.status)}
              </span>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${project.progress}%"></div>
              </div>
              <span>${project.progress}%</span>
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button class="action-btn delete" onclick="Actions.deleteProject(${project.id})" title="Remover">
            🗑️
          </button>
        </div>
      </div>
    `).join('');
  },
  
  // Renderizar lista de tarefas
  renderTasks() {
    const container = document.getElementById('tasksList');
    if (!container) return;
    
    if (AppState.tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">✅</div>
          <p class="empty-state-text">Nenhuma tarefa ainda. Adicione sua primeira tarefa!</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = AppState.tasks.map(task => `
      <div class="list-item" data-id="${task.id}">
        <div class="item-info">
          <div class="item-checkbox ${task.completed ? 'checked' : ''}" 
               onclick="Actions.toggleTask(${task.id})">
          </div>
          <div class="item-content">
            <div class="item-name ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.name)}</div>
            <div class="item-meta">
              <span class="priority-badge priority-${task.priority}">
                ${this.formatPriority(task.priority)}
              </span>
              <span>📁 ${this.escapeHtml(AppState.getProjectName(task.projectId))}</span>
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button class="action-btn delete" onclick="Actions.deleteTask(${task.id})" title="Remover">
            🗑️
          </button>
        </div>
      </div>
    `).join('');
  },
  
  // Atualizar select de projetos no modal de tarefas
  updateProjectSelect() {
    const select = document.getElementById('taskProject');
    if (!select) return;
    
    if (AppState.projects.length === 0) {
      select.innerHTML = '<option value="">Nenhum projeto disponível</option>';
      return;
    }
    
    select.innerHTML = AppState.projects.map(project => 
      `<option value="${project.id}">${this.escapeHtml(project.name)}</option>`
    ).join('');
  },
  
  // Helpers
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
  
  formatStatus(status) {
    const statusMap = {
      'em-andamento': 'Em Andamento',
      'planejando': 'Planejando',
      'concluido': 'Concluído'
    };
    return statusMap[status] || status;
  },
  
  formatPriority(priority) {
    const priorityMap = {
      'alta': 'Alta',
      'media': 'Média',
      'baixa': 'Baixa'
    };
    return priorityMap[priority] || priority;
  },
  
  // Renderizar tudo
  render() {
    this.updateStats();
    this.renderProjects();
    this.renderTasks();
    this.updateProjectSelect();
  }
};

// ========================================
// Ações do Usuário (Controllers)
// ========================================

const Actions = {
  // Projetos
  deleteProject(id) {
    if (confirm('Tem certeza que deseja remover este projeto? Todas as tarefas associadas também serão removidas.')) {
      AppState.removeProject(id);
      UI.render();
      this.showNotification('Projeto removido com sucesso!', '🗑️');
    }
  },
  
  createProject(name, status, progress) {
    const project = AppState.addProject({
      name,
      status,
      progress: parseInt(progress) || 0
    });
    UI.render();
    this.showNotification(`Projeto "${name}" criado!`, '📁');
    return project;
  },
  
  // Tarefas
  deleteTask(id) {
    AppState.removeTask(id);
    UI.render();
    this.showNotification('Tarefa removida!', '🗑️');
  },
  
  toggleTask(id) {
    AppState.toggleTask(id);
    UI.render();
  },
  
  createTask(name, projectId, priority) {
    if (!projectId) {
      alert('Selecione um projeto para a tarefa.');
      return null;
    }
    
    const task = AppState.addTask({
      name,
      projectId: parseInt(projectId),
      priority
    });
    UI.render();
    this.showNotification(`Tarefa "${name}" criada!`, '✅');
    return task;
  },
  
  // Notificações
  showNotification(message, icon = '🔔') {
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
    
    // Atualizar badge
    const badge = document.querySelector('.notification-badge');
    const currentCount = parseInt(badge.textContent) || 0;
    badge.textContent = currentCount + 1;
  },
  
  clearNotifications() {
    const list = document.getElementById('notificationList');
    list.innerHTML = `
      <div class="notification-item">
        <span class="notification-icon">✨</span>
        <div class="notification-content">
          <p>Nenhuma notificação</p>
          <span class="notification-time">Agora</span>
        </div>
      </div>
    `;
    document.querySelector('.notification-badge').textContent = '0';
  }
};

// ========================================
// Modais
// ========================================

const Modals = {
  open(modalId) {
    document.getElementById(modalId).classList.add('active');
  },
  
  close(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Limpar form
    const form = document.getElementById(modalId).querySelector('form');
    if (form) form.reset();
  },
  
  closeAll() {
    document.querySelectorAll('.modal').forEach(modal => {
      modal.classList.remove('active');
    });
  }
};

// ========================================
// Event Listeners
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  // Load theme from settings FIRST
  const settings = JSON.parse(localStorage.getItem('devflow_settings') || '{}');
  const savedTheme = settings.theme || 'dark';
  
  if (savedTheme === 'light') {
    document.documentElement.classList.add('light-theme');
  } else if (savedTheme === 'system') {
    const isLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    if (isLight) document.documentElement.classList.add('light-theme');
  } // dark default
  
  // Auth check - redirect if not logged in
  const userData = localStorage.getItem('devflow_user') || sessionStorage.getItem('devflow_user');
  if (!userData) {
    window.location.href = 'login.html';
    return;
  }
  
  const user = JSON.parse(userData);
  // Update user UI
  const userElements = document.querySelectorAll('.user-name, #displayName');
  userElements.forEach(el => el.textContent = user.name || 'User');
  
  const initials = (user.name || 'DU').split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
  
  // Update avatars with photo or initials
  if (user.avatar) {
    document.querySelectorAll('.user-avatar').forEach(el => {
      el.innerHTML = `<img src="${user.avatar}" alt="Avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
    });
  } else {
    document.querySelectorAll('.user-avatar, .avatar-placeholder').forEach(el => el.textContent = initials);
  }
  
  // Set active nav item based on current page URL
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('href') === currentPath) {
      item.classList.add('active');
    }
  });
  
  // Carregar dados
  AppState.load();
  UI.render();

  
  // Menu Toggle (Mobile)
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.querySelector('.sidebar');
  const mainContent = document.querySelector('.main-content');
  
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
  });
  
  // Fechar sidebar ao clicar fora (mobile)
  mainContent.addEventListener('click', () => {
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('active');
    }
  });
  
// Navegação da Sidebar
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      const page = item.dataset.page;
      document.querySelector('.page-title').textContent = 
        page.charAt(0).toUpperCase() + page.slice(1);
      
      // Navigate to the href after UI update
      const href = item.getAttribute('href');
      if (href) {
        setTimeout(() => {
          window.location.href = href;
        }, 150); // Small delay for smooth active transition
      }
    });
  });
  
  // Logout
  on('logoutBtn', 'click', () => {
    if (confirm('Deseja realmente sair?')) {
      alert('Você foi desconectado! (Simulação)');
    }
  });
  
  // Notificações Toggle
  const notificationBtn = document.getElementById('notificationBtn');
  const notificationPanel = document.getElementById('notificationPanel');
  
  if (notificationBtn && notificationPanel) {
    notificationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationPanel.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
      if (!notificationPanel.contains(e.target) && e.target !== notificationBtn) {
        notificationPanel.classList.remove('active');
      }
    });
  }
  
  on('clearNotifications', 'click', () => {
    Actions.clearNotifications();
  });
  
  // Abrir Modais
  on('addProjectBtn', 'click', () => {
    Modals.open('projectModal');
  });
  
  on('addTaskBtn', 'click', () => {
    UI.updateProjectSelect();
    Modals.open('taskModal');
  });
  
  // Fechar Modais
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      Modals.close(btn.dataset.close);
    });
  });
  
  // Fechar modal ao clicar fora
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        Modals.closeAll();
      }
    });
  });
  
  // Form de Projeto
  on('projectForm', 'submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('projectName').value.trim();
    const status = document.getElementById('projectStatus').value;
    const progress = document.getElementById('projectProgress').value;
    
    if (name) {
      Actions.createProject(name, status, progress);
      Modals.close('projectModal');
    }
  });
  
  // Form de Tarefa
  on('taskForm', 'submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('taskName').value.trim();
    const projectId = document.getElementById('taskProject').value;
    const priority = document.getElementById('taskPriority').value;
    
    if (name) {
      const task = Actions.createTask(name, projectId, priority);
      if (task) {
        Modals.close('taskModal');
      }
    }
  });
  
  // Tecla ESC para fechar modais
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      Modals.closeAll();
      notificationPanel.classList.remove('active');
    }
  });
});

// Expor para uso global (botões inline)
window.Actions = Actions;

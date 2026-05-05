/**
 * DevFlow - Settings Page JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  AppState.load();
  initSettingsPage();
  setupSettingsEventListeners();
  loadUserSettings();
});

function initSettingsPage() {
  updateStorageInfo();
}

function loadUserSettings() {
// Load user data
  const userData = JSON.parse(localStorage.getItem('devflow_user') || '{}');
  
  if (userData.name) {
    const nameParts = userData.name.split(' ');
    document.getElementById('firstName').value = nameParts[0] || '';
    document.getElementById('lastName').value = nameParts.slice(1).join(' ') || '';
    document.getElementById('displayName').textContent = userData.name;
  }
  
  if (userData.email) {
    document.getElementById('email').value = userData.email;
    document.getElementById('displayEmail').textContent = userData.email;
  }
  
  // Load profile photo
  if (userData.avatar) {
    const img = document.getElementById('profileAvatarImg');
    img.src = userData.avatar;
    img.style.display = 'block';
    document.getElementById('profileAvatarPlaceholder').style.display = 'none';
  }
  
  // Load saved settings
  const settings = JSON.parse(localStorage.getItem('devflow_settings') || '{}');
  
  if (settings.theme) {
    document.querySelectorAll('.theme-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === settings.theme);
    });
  }
  
  if (settings.accentColor) {
    document.querySelectorAll('.accent-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.accent === settings.accentColor);
    });
    document.documentElement.style.setProperty('--primary', settings.accentColor);
  }
  
  // Load toggle settings
  const toggles = ['compactSidebar', 'animations', 'emailNotifications', 'pushNotifications', 
                   'taskReminders', 'weeklyDigest', 'notificationSounds'];
  
  toggles.forEach(id => {
    const toggle = document.getElementById(id);
    if (toggle && settings[id] !== undefined) {
      toggle.checked = settings[id];
    }
  });
}

function saveSettings() {
  const settings = {
    theme: document.querySelector('.theme-option.active')?.dataset.theme || 'dark',
    accentColor: document.querySelector('.accent-option.active')?.dataset.accent || '#6366f1',
    compactSidebar: document.getElementById('compactSidebar').checked,
    animations: document.getElementById('animations').checked,
    emailNotifications: document.getElementById('emailNotifications').checked,
    pushNotifications: document.getElementById('pushNotifications').checked,
    taskReminders: document.getElementById('taskReminders').checked,
    weeklyDigest: document.getElementById('weeklyDigest').checked,
    notificationSounds: document.getElementById('notificationSounds').checked
  };
  
  localStorage.setItem('devflow_settings', JSON.stringify(settings));
}

function formatTheme(theme) {
  const map = { dark: 'escuro', light: 'claro', system: 'sistema' };
  return map[theme] || theme;
}

function setupSettingsEventListeners() {
  // Settings Navigation
  document.querySelectorAll('.settings-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      // Update nav
      document.querySelectorAll('.settings-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      // Show section
      const sectionId = item.dataset.section + '-section';
      document.querySelectorAll('.settings-section').forEach(s => s.classList.remove('active'));
      document.getElementById(sectionId).classList.add('active');
    });
  });
  
  // Profile Form
  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    
    const userData = JSON.parse(localStorage.getItem('devflow_user') || '{}');
    userData.name = `${firstName} ${lastName}`.trim();
    userData.email = email;
    
    localStorage.setItem('devflow_user', JSON.stringify(userData));
    
    // Update display
    document.getElementById('displayName').textContent = userData.name;
    document.getElementById('displayEmail').textContent = userData.email;
    document.querySelector('.user-name').textContent = userData.name;
    
    const initials = userData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    document.querySelectorAll('.user-avatar:not(.profile-avatar-img), .avatar-placeholder:not(#profileAvatarImg + .avatar-placeholder)').forEach(el => el.textContent = initials);
    
    showNotification('Perfil atualizado com sucesso!', '👤');
  });
  
  // Avatar upload handler
  document.getElementById('avatarUpload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const userData = JSON.parse(localStorage.getItem('devflow_user') || '{}');
        userData.avatar = ev.target.result; // Base64
        localStorage.setItem('devflow_user', JSON.stringify(userData));
        
        // Update all avatar imgs/placeholders
        const img = document.getElementById('profileAvatarImg');
        img.src = userData.avatar;
        img.style.display = 'block';
        document.getElementById('profileAvatarPlaceholder').style.display = 'none';
        
        // Global update
        document.querySelectorAll('.user-avatar').forEach(el => {
          el.style.backgroundImage = `url(${userData.avatar})`;
          el.style.backgroundSize = 'cover';
          el.textContent = '';
        });
        
        showNotification('Foto de perfil atualizada!', '👤');
      };
      reader.readAsDataURL(file);
    }
  });
  
  // Theme Selection
  document.querySelectorAll('.theme-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-option').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const theme = btn.dataset.theme;
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.classList.add('theme-transition');
      setTimeout(() => document.body.classList.remove('theme-transition'), 300);
      
      saveSettings();
      showNotification(`Tema ${formatTheme(theme)} ativado!`, '🎨');
    });
  });
  
  // Accent Color Selection
  document.querySelectorAll('.accent-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.accent-option').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.documentElement.style.setProperty('--primary', btn.dataset.accent);
      saveSettings();
      showNotification('Cor alterada!', '🎨');
    });
  });
  
  // Toggle switches
  document.querySelectorAll('.toggle-switch input').forEach(toggle => {
    toggle.addEventListener('change', () => {
      saveSettings();
    });
  });
  
  // Change Password
  document.getElementById('changePasswordBtn').addEventListener('click', () => {
    Modals.open('passwordModal');
  });
  
  document.getElementById('passwordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;
    
    if (newPassword !== confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }
    
    Modals.close('passwordModal');
    showNotification('Senha alterada com sucesso!', '🔐');
    document.getElementById('passwordForm').reset();
  });
  
  // 2FA
  document.getElementById('enable2FABtn').addEventListener('click', () => {
    showNotification('Autenticação em dois fatores em desenvolvimento!', '📱');
  });
  
  // Sessions
  document.getElementById('viewSessionsBtn').addEventListener('click', () => {
    showNotification('Gerenciamento de sessões em desenvolvimento!', '📋');
  });
  
  // Delete Account
  document.getElementById('deleteAccountBtn').addEventListener('click', () => {
    if (confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
      if (confirm('Esta ação é permanente. Todos os seus dados serão perdidos. Continuar?')) {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = 'login.html';
      }
    }
  });
  
  // Export Data
  document.getElementById('exportDataBtn').addEventListener('click', () => {
    const data = {
      projects: AppState.projects,
      tasks: AppState.tasks,
      settings: JSON.parse(localStorage.getItem('devflow_settings') || '{}'),
      user: JSON.parse(localStorage.getItem('devflow_user') || '{}'),
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Dados exportados com sucesso!', '📥');
  });
  
  // Import Data
  document.getElementById('importDataBtn').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        
        if (data.projects) {
          localStorage.setItem('devflow_projects', JSON.stringify(data.projects));
        }
        if (data.tasks) {
          localStorage.setItem('devflow_tasks', JSON.stringify(data.tasks));
        }
        if (data.settings) {
          localStorage.setItem('devflow_settings', JSON.stringify(data.settings));
        }
        if (data.user) {
          localStorage.setItem('devflow_user', JSON.stringify(data.user));
        }
        
        showNotification('Dados importados com sucesso!', '📤');
        
        // Reload to apply changes
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (error) {
        alert('Erro ao importar arquivo. Verifique se é um arquivo válido.');
      }
    };
    reader.readAsText(file);
  });
  
  // Sync Data
  document.getElementById('syncDataBtn').addEventListener('click', () => {
    showNotification('Dados sincronizados!', '🔄');
  });
  
  // Clear All Data
  document.getElementById('clearAllDataBtn').addEventListener('click', () => {
    if (confirm('Tem certeza que deseja limpar todos os dados? Esta ação não pode ser desfeita.')) {
      localStorage.removeItem('devflow_projects');
      localStorage.removeItem('devflow_tasks');
      AppState.projects = [];
      AppState.tasks = [];
      AppState.save();
      
      showNotification('Todos os dados foram removidos!', '🗑️');
      updateStorageInfo();
    }
  });
  
  // Close modals
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      Modals.close(btn.dataset.close);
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

function updateStorageInfo() {
  let total = 0;
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length * 2; // UTF-16 = 2 bytes per char
    }
  }
  
  const kb = Math.round(total / 1024);
  document.getElementById('storageUsed').textContent = kb + ' KB';
  
  const percentage = Math.min((kb / 5120) * 100, 100); // 5MB max
  document.querySelector('.storage-fill').style.width = percentage + '%';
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

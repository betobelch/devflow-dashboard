/**
 * DevFlow - Authentication JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  // Toggle password visibility
  const togglePasswordBtns = document.querySelectorAll('.toggle-password');
  
  togglePasswordBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const icon = btn.querySelector('.eye-icon');
      
      if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '🙈';
      } else {
        input.type = 'password';
        icon.textContent = '👁️';
      }
    });
  });

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const rememberMe = document.getElementById('rememberMe').checked;
      
      // Simulated login
      if (email && password) {
        // Store user data
        const userData = {
          email: email,
          name: email.split('@')[0],
          loggedIn: true
        };
        
        if (rememberMe) {
          localStorage.setItem('devflow_user', JSON.stringify(userData));
        } else {
          sessionStorage.setItem('devflow_user', JSON.stringify(userData));
        }
        
        // Show success message
        showMessage('Login realizado com sucesso!', 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      }
    });
  }

  // Register Form
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const terms = document.getElementById('terms').checked;
      
      // Validation
      if (password !== confirmPassword) {
        showMessage('As senhas não coincidem!', 'error');
        return;
      }
      
      if (password.length < 8) {
        showMessage('A senha deve ter pelo menos 8 caracteres!', 'error');
        return;
      }
      
      if (!terms) {
        showMessage('Você deve aceitar os termos de uso!', 'error');
        return;
      }
      
      // Store user data
      const userData = {
        name: name,
        email: email,
        loggedIn: true
      };
      
      localStorage.setItem('devflow_user', JSON.stringify(userData));
      
      // Show success message
      showMessage('Conta criada com sucesso!', 'success');
      
      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    });
  }

  // Social login buttons
  const socialButtons = document.querySelectorAll('.btn-social');
  socialButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      showMessage('Login social em desenvolvimento!', 'info');
    });
  });

  // Forgot password link
  const forgotLink = document.querySelector('.forgot-link');
  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      showMessage('Funcionalidade em desenvolvimento!', 'info');
    });
  }
});

// Show message function
function showMessage(text, type = 'info') {
  // Remove existing message
  const existing = document.querySelector('.auth-message');
  if (existing) {
    existing.remove();
  }
  
  const message = document.createElement('div');
  message.className = `auth-message ${type}`;
  message.textContent = text;
  
  const form = document.querySelector('.auth-form');
  form.insertBefore(message, form.firstChild);
  
  // Auto remove after 3 seconds
  setTimeout(() => {
    message.remove();
  }, 3000);
}

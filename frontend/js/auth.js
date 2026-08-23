/* auth.js – Handles login and register forms */

document.addEventListener('DOMContentLoaded', () => {
  renderNav();

  // If already logged in, redirect to home
  if (isLoggedIn() && (
    window.location.pathname.endsWith('login.html') ||
    window.location.pathname.endsWith('register.html')
  )) {
    window.location.href = 'index.html';
    return;
  }

  const loginForm    = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleLogin();
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      await handleRegister();
    });
  }
});

async function handleLogin() {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const btn      = document.getElementById('login-btn');

  hideAlert('auth-alert');

  if (!email || !password) {
    showAlert('auth-alert', 'Email and password are required.');
    return;
  }

  btn.disabled    = true;
  btn.textContent = 'Logging in…';

  try {
    const res  = await fetch(`${API_BASE}/auth/login.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (res.ok) {
      setUser({ user_id: data.user_id, username: data.username, role: data.role });
      showToast(`Welcome back, ${data.username}!`, 'success');
      setTimeout(() => window.location.href = 'index.html', 800);
    } else {
      showAlert('auth-alert', data.error || 'Login failed.');
      btn.disabled    = false;
      btn.textContent = 'Login';
    }
  } catch {
    showAlert('auth-alert', 'Network error. Please try again.');
    btn.disabled    = false;
    btn.textContent = 'Login';
  }
}

async function handleRegister() {
  const username = document.getElementById('username').value.trim();
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirm  = document.getElementById('confirm-password').value;
  const btn      = document.getElementById('register-btn');

  hideAlert('auth-alert');

  if (!username || !email || !password || !confirm) {
    showAlert('auth-alert', 'All fields are required.');
    return;
  }
  if (password !== confirm) {
    showAlert('auth-alert', 'Passwords do not match.');
    return;
  }
  if (password.length < 6) {
    showAlert('auth-alert', 'Password must be at least 6 characters.');
    return;
  }

  btn.disabled    = true;
  btn.textContent = 'Creating account…';

  try {
    const res  = await fetch(`${API_BASE}/auth/register.php`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();

    if (res.ok) {
      showAlert('auth-alert', data.message || 'Registration successful! Redirecting to login…', 'success');
      setTimeout(() => window.location.href = 'login.html', 1600);
    } else {
      showAlert('auth-alert', data.error || 'Registration failed.');
      btn.disabled    = false;
      btn.textContent = 'Create Account';
    }
  } catch {
    showAlert('auth-alert', 'Network error. Please try again.');
    btn.disabled    = false;
    btn.textContent = 'Create Account';
  }
}

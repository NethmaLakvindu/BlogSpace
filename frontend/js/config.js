/**
 * config.js
 * Shared configuration used by all frontend JS files.
 * Dynamically computes the API base path so the project
 * works regardless of where it is placed in htdocs.
 */

// Derives the project root from the current page URL.
// e.g. http://localhost/blog-app/frontend/index.html
//   -> API_BASE = http://localhost/blog-app/backend/api
const API_BASE = (() => {
  const path = window.location.pathname; // e.g. /blog-app/frontend/index.html
  const idx  = path.indexOf('/frontend/');
  if (idx === -1) return '/backend/api'; // fallback
  return window.location.origin + path.slice(0, idx) + '/backend/api';
})();

/* ---------- Auth helpers (localStorage) ---------- */
function getUser() {
  try { return JSON.parse(localStorage.getItem('blog_user')) || null; }
  catch { return null; }
}
function setUser(data) {
  localStorage.setItem('blog_user', JSON.stringify(data));
}
function clearUser() {
  localStorage.removeItem('blog_user');
}
function isLoggedIn() {
  return !!getUser();
}

/* ---------- Toast ---------- */
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className   = `toast ${type}`;
  t.classList.add('show');
  clearTimeout(t._tid);
  t._tid = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- Alert ---------- */
function showAlert(elId, msg, type = 'error') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = msg;
  el.className   = `alert alert-${type} show`;
}
function hideAlert(elId) {
  const el = document.getElementById(elId);
  if (el) el.className = 'alert';
}

/* ---------- Date formatting ---------- */
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/* ---------- Build nav based on auth state ---------- */
function renderNav() {
  const linksEl = document.getElementById('nav-links');
  if (!linksEl) return;
  const user = getUser();
  if (user) {
    linksEl.innerHTML = `
      <span class="btn btn-ghost" style="cursor:default; color:var(--text-muted)">
        👋 ${escHtml(user.username)}
      </span>
      <a href="editor.html" class="btn btn-primary btn-sm">
        <span>✏️</span> <span>New Post</span>
      </a>
      <button id="logout-btn" class="btn btn-secondary btn-sm">Logout</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch(`${API_BASE}/auth/logout.php`, { method: 'POST', credentials: 'include' });
      clearUser();
      window.location.href = 'index.html';
    });
  } else {
    linksEl.innerHTML = `
      <a href="login.html"    class="btn btn-secondary btn-sm">Login</a>
      <a href="register.html" class="btn btn-primary    btn-sm">Register</a>
    `;
  }
}

/* ---------- HTML escape ---------- */
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

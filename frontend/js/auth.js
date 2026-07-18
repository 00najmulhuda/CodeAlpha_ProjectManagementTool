// Shared authentication helpers used across protected pages

function getCurrentUser() {
  const raw = localStorage.getItem('taskflow_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function requireAuth() {
  const token = localStorage.getItem('taskflow_token');
  if (!token) {
    window.location.href = 'login.html';
    return null;
  }
  return getCurrentUser();
}

function redirectIfAuthenticated() {
  const token = localStorage.getItem('taskflow_token');
  if (token) {
    window.location.href = 'dashboard.html';
  }
}

function logout() {
  localStorage.removeItem('taskflow_token');
  localStorage.removeItem('taskflow_user');
  window.location.href = 'login.html';
}

function saveSession(token, user) {
  localStorage.setItem('taskflow_token', token);
  localStorage.setItem('taskflow_user', JSON.stringify(user));
}

// Populate the sidebar user chip + wire the logout button (present on all app pages)
function initUserChip() {
  const user = getCurrentUser();
  if (!user) return;

  const nameEl = document.getElementById('sidebar-user-name');
  const emailEl = document.getElementById('sidebar-user-email');
  const avatarEl = document.getElementById('sidebar-user-avatar');
  if (nameEl) nameEl.textContent = user.name;
  if (emailEl) emailEl.textContent = user.email;
  if (avatarEl) avatarEl.textContent = getInitials(user.name);

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  const menuBtn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('sidebar');
  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
  }
}

redirectIfAuthenticated();

const loginForm = document.getElementById('login-form');
const loginBtn = document.getElementById('login-btn');

function setFieldError(groupId, hasError) {
  const group = document.getElementById(groupId);
  group.classList.toggle('has-error', hasError);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  setFieldError('email-group', !emailValid);
  setFieldError('password-group', !password);

  if (!emailValid || !password) return;

  loginBtn.disabled = true;
  loginBtn.textContent = 'Logging in...';

  try {
    const data = await Api.post('/auth/login', { email, password });
    saveSession(data.token, data.user);
    showToast('Welcome back!', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 400);
  } catch (err) {
    showToast(err.message, 'error');
    loginBtn.disabled = false;
    loginBtn.textContent = 'Log in';
  }
});

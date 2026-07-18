redirectIfAuthenticated();

const registerForm = document.getElementById('register-form');
const registerBtn = document.getElementById('register-btn');

function setFieldError(groupId, hasError) {
  const group = document.getElementById(groupId);
  group.classList.toggle('has-error', hasError);
}

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  setFieldError('name-group', !name);
  setFieldError('email-group', !emailValid);
  setFieldError('password-group', password.length < 6);

  if (!name || !emailValid || password.length < 6) return;

  registerBtn.disabled = true;
  registerBtn.textContent = 'Creating account...';

  try {
    const data = await Api.post('/auth/register', { name, email, password });
    saveSession(data.token, data.user);
    showToast('Account created successfully!', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 400);
  } catch (err) {
    showToast(err.message, 'error');
    registerBtn.disabled = false;
    registerBtn.textContent = 'Create account';
  }
});

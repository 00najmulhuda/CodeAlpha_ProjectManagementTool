const user = requireAuth();
initUserChip();

if (user) {
  document.getElementById('welcome-msg').textContent = `Welcome back, ${user.name.split(' ')[0]}. Here's what's happening across your projects.`;
}

let deleteTargetId = null;
let loadedProjects = [];

// ---------------------------------------------------------------------
// Load dashboard stats
// ---------------------------------------------------------------------
async function loadStats() {
  try {
    const { stats } = await Api.get('/tasks/stats');
    const grid = document.getElementById('stats-grid');
    grid.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon icon-projects">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
        </div>
        <div><div class="stat-value">${stats.totalProjects}</div><div class="stat-label">Total Projects</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-total">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        </div>
        <div><div class="stat-value">${stats.totalTasks}</div><div class="stat-label">Total Tasks</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-pending">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
        </div>
        <div><div class="stat-value">${stats.pendingTasks}</div><div class="stat-label">Pending Tasks</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-completed">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>
        </div>
        <div><div class="stat-value">${stats.completedTasks}</div><div class="stat-label">Completed Tasks</div></div>
      </div>
    `;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ---------------------------------------------------------------------
// Load projects
// ---------------------------------------------------------------------
async function loadProjects() {
  const container = document.getElementById('projects-container');
  try {
    const { projects } = await Api.get('/projects');
    loadedProjects = projects;

    if (projects.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
          </div>
          <h3>No projects yet</h3>
          <p>Create your first project to start organizing tasks and collaborating with your team.</p>
          <button class="btn btn-primary" onclick="openProjectModal()">Create a project</button>
        </div>
      `;
      return;
    }

    container.innerHTML = `<div class="projects-grid">${projects.map(renderProjectCard).join('')}</div>`;
  } catch (err) {
    showToast(err.message, 'error');
    container.innerHTML = `<div class="empty-state"><p>Could not load projects. Please refresh the page.</p></div>`;
  }
}

function renderProjectCard(project) {
  const total = project.task_count || 0;
  const completed = project.completed_count || 0;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return `
    <div class="project-card" data-project-id="${project.id}" data-action="open">
      <div class="project-card-top">
        <h3>${escapeHtml(project.title)}</h3>
      </div>
      <p class="project-desc">${project.description ? escapeHtml(project.description) : 'No description provided.'}</p>
      <div class="project-meta">
        <div class="progress-ring-wrap">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span>${completed}/${total} tasks</span>
        </div>
        <span>${formatDate(project.created_at)}</span>
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-action="edit" data-project-id="${project.id}">Edit</button>
        <button type="button" class="btn btn-danger btn-sm" style="flex:1;" data-action="delete" data-project-id="${project.id}">Delete</button>
      </div>
    </div>
  `;
}

// Event delegation for project cards — avoids embedding untrusted strings in inline handlers
document.getElementById('projects-container').addEventListener('click', (e) => {
  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  const id = actionEl.dataset.projectId;

  if (action === 'edit') {
    e.stopPropagation();
    const project = loadedProjects.find(p => String(p.id) === id);
    if (project) openProjectModal(project.id, project.title, project.description || '');
  } else if (action === 'delete') {
    e.stopPropagation();
    openDeleteModal(id);
  } else if (action === 'open') {
    window.location.href = `project.html?id=${id}`;
  }
});

// ---------------------------------------------------------------------
// Project modal (create / edit)
// ---------------------------------------------------------------------
const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('project-form');

function openProjectModal(id, title, description) {
  document.getElementById('project-id').value = id || '';
  document.getElementById('project-title').value = title || '';
  document.getElementById('project-description').value = description || '';
  document.getElementById('project-modal-title').textContent = id ? 'Edit Project' : 'New Project';
  document.getElementById('project-title-group').classList.remove('has-error');
  projectModal.classList.add('open');
  setTimeout(() => document.getElementById('project-title').focus(), 100);
}

function closeProjectModal() {
  projectModal.classList.remove('open');
  projectForm.reset();
}

document.getElementById('new-project-btn').addEventListener('click', () => openProjectModal());
document.getElementById('new-project-btn-top').addEventListener('click', () => openProjectModal());
document.getElementById('project-modal-close').addEventListener('click', closeProjectModal);
document.getElementById('project-cancel-btn').addEventListener('click', closeProjectModal);
projectModal.addEventListener('click', (e) => { if (e.target === projectModal) closeProjectModal(); });

projectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('project-id').value;
  const title = document.getElementById('project-title').value.trim();
  const description = document.getElementById('project-description').value.trim();

  if (!title) {
    document.getElementById('project-title-group').classList.add('has-error');
    return;
  }

  const saveBtn = document.getElementById('project-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    if (id) {
      await Api.put(`/projects/${id}`, { title, description });
      showToast('Project updated successfully.', 'success');
    } else {
      await Api.post('/projects', { title, description });
      showToast('Project created successfully.', 'success');
    }
    closeProjectModal();
    loadProjects();
    loadStats();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Project';
  }
});

// ---------------------------------------------------------------------
// Delete modal
// ---------------------------------------------------------------------
const deleteModal = document.getElementById('delete-modal');

function openDeleteModal(id) {
  deleteTargetId = id;
  deleteModal.classList.add('open');
}
function closeDeleteModal() {
  deleteModal.classList.remove('open');
  deleteTargetId = null;
}

document.getElementById('delete-modal-close').addEventListener('click', closeDeleteModal);
document.getElementById('delete-cancel-btn').addEventListener('click', closeDeleteModal);
deleteModal.addEventListener('click', (e) => { if (e.target === deleteModal) closeDeleteModal(); });

document.getElementById('delete-confirm-btn').addEventListener('click', async () => {
  if (!deleteTargetId) return;
  const btn = document.getElementById('delete-confirm-btn');
  btn.disabled = true;
  btn.textContent = 'Deleting...';
  try {
    await Api.delete(`/projects/${deleteTargetId}`);
    showToast('Project deleted.', 'success');
    closeDeleteModal();
    loadProjects();
    loadStats();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Delete Project';
  }
});

// ---------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------
loadStats();
loadProjects();

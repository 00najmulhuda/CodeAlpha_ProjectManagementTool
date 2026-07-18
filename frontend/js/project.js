const user = requireAuth();
initUserChip();

const params = new URLSearchParams(window.location.search);
const projectId = params.get('id');

if (!projectId) {
  window.location.href = 'dashboard.html';
}

let currentProject = null;
let allUsers = [];
let currentTaskId = null;
let deleteTaskTargetId = null;

// ---------------------------------------------------------------------
// Load project header
// ---------------------------------------------------------------------
async function loadProject() {
  const headerContainer = document.getElementById('project-header-container');
  try {
    const { project } = await Api.get(`/projects/${projectId}`);
    currentProject = project;
    document.title = `${project.title} — TaskFlow`;

    headerContainer.innerHTML = `
      <div class="project-header">
        <div class="project-header-top">
          <div>
            <h1>${escapeHtml(project.title)}</h1>
            <p class="project-desc-full">${project.description ? escapeHtml(project.description) : 'No description provided.'}</p>
          </div>
          <div class="project-header-actions">
            <button class="btn btn-secondary btn-sm" id="edit-project-btn">Edit</button>
            <button class="btn btn-danger btn-sm" id="delete-project-btn">Delete</button>
          </div>
        </div>
        <div class="text-muted" style="font-size:12.5px;">Created ${formatDate(project.created_at)} · Owner: ${escapeHtml(project.owner_name)}</div>
      </div>
    `;

    document.getElementById('edit-project-btn').addEventListener('click', openProjectEditModal);
    document.getElementById('delete-project-btn').addEventListener('click', confirmDeleteProject);
  } catch (err) {
    showToast(err.message, 'error');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
  }
}

// ---------------------------------------------------------------------
// Load users (for assignee dropdown)
// ---------------------------------------------------------------------
async function loadUsers() {
  try {
    const { users } = await Api.get('/auth/users');
    allUsers = users;
    const select = document.getElementById('task-assignee');
    select.innerHTML = '<option value="">Unassigned</option>' +
      users.map(u => `<option value="${u.id}">${escapeHtml(u.name)}</option>`).join('');
  } catch (err) {
    // Non-critical — assignment dropdown just stays limited
  }
}

// ---------------------------------------------------------------------
// Load & render task board
// ---------------------------------------------------------------------
async function loadTasks() {
  const container = document.getElementById('task-board-container');
  try {
    const { tasks } = await Api.get(`/tasks?project_id=${projectId}`);

    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          </div>
          <h3>No tasks yet</h3>
          <p>Break this project down into tasks to start tracking progress.</p>
          <button class="btn btn-primary" onclick="openTaskModal()">Create a task</button>
        </div>
      `;
      return;
    }

    const groups = {
      'Pending': tasks.filter(t => t.status === 'Pending'),
      'In Progress': tasks.filter(t => t.status === 'In Progress'),
      'Completed': tasks.filter(t => t.status === 'Completed')
    };

    container.innerHTML = `
      <div class="task-board">
        ${renderColumn('Pending', 'dot-pending', groups['Pending'])}
        ${renderColumn('In Progress', 'dot-progress', groups['In Progress'])}
        ${renderColumn('Completed', 'dot-completed', groups['Completed'])}
      </div>
    `;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderColumn(title, dotClass, tasks) {
  return `
    <div class="task-column">
      <div class="task-column-header">
        <div class="col-title"><span class="status-dot ${dotClass}"></span>${title}</div>
        <span class="col-count">${tasks.length}</span>
      </div>
      ${tasks.map(renderTaskCard).join('') || '<div style="text-align:center; padding:20px 0; color:var(--text-muted); font-size:13px;">No tasks</div>'}
    </div>
  `;
}

function renderTaskCard(task) {
  const overdue = isOverdue(task.due_date, task.status);
  return `
    <div class="task-card" onclick="openTaskModal(${task.id})">
      <h4>${escapeHtml(task.title)}</h4>
      ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}
      <div class="task-card-footer">
        <span class="task-due ${overdue ? 'overdue' : ''}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          ${formatDate(task.due_date)}
        </span>
        ${task.assigned_user_name ? `<span class="assignee-badge" title="${escapeHtml(task.assigned_user_name)}">${getInitials(task.assigned_user_name)}</span>` : ''}
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// Task modal (create / edit)
// ---------------------------------------------------------------------
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');

async function openTaskModal(taskId) {
  currentTaskId = taskId || null;
  document.getElementById('task-id').value = taskId || '';
  document.getElementById('task-title-group').classList.remove('has-error');
  const commentsWrapper = document.getElementById('comments-wrapper');

  if (taskId) {
    document.getElementById('task-modal-title').textContent = 'Edit Task';
    commentsWrapper.classList.remove('hidden');
    try {
      const { task } = await Api.get(`/tasks/${taskId}`);
      document.getElementById('task-title').value = task.title;
      document.getElementById('task-description').value = task.description || '';
      document.getElementById('task-status').value = task.status;
      document.getElementById('task-due-date').value = task.due_date ? task.due_date.substring(0, 10) : '';
      document.getElementById('task-assignee').value = task.assigned_user_id || '';
      loadComments(taskId);

      // Show delete option via a small trick: add delete button next to save if not present
      addDeleteTaskButton(taskId);
    } catch (err) {
      showToast(err.message, 'error');
      return;
    }
  } else {
    document.getElementById('task-modal-title').textContent = 'New Task';
    commentsWrapper.classList.add('hidden');
    taskForm.reset();
    document.getElementById('task-status').value = 'Pending';
    removeDeleteTaskButton();
  }

  taskModal.classList.add('open');
  setTimeout(() => document.getElementById('task-title').focus(), 100);
}

function addDeleteTaskButton(taskId) {
  removeDeleteTaskButton();
  const actions = document.querySelector('#task-form .modal-actions');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-danger';
  btn.id = 'task-delete-trigger-btn';
  btn.textContent = 'Delete';
  btn.style.marginRight = 'auto';
  btn.addEventListener('click', () => {
    deleteTaskTargetId = taskId;
    document.getElementById('task-delete-modal').classList.add('open');
  });
  actions.prepend(btn);
}

function removeDeleteTaskButton() {
  const existing = document.getElementById('task-delete-trigger-btn');
  if (existing) existing.remove();
}

function closeTaskModal() {
  taskModal.classList.remove('open');
  taskForm.reset();
  currentTaskId = null;
  removeDeleteTaskButton();
}

document.getElementById('new-task-btn').addEventListener('click', () => openTaskModal());
document.getElementById('task-modal-close').addEventListener('click', closeTaskModal);
document.getElementById('task-cancel-btn').addEventListener('click', closeTaskModal);
taskModal.addEventListener('click', (e) => { if (e.target === taskModal) closeTaskModal(); });

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('task-title').value.trim();
  if (!title) {
    document.getElementById('task-title-group').classList.add('has-error');
    return;
  }

  const payload = {
    project_id: projectId,
    title,
    description: document.getElementById('task-description').value.trim(),
    status: document.getElementById('task-status').value,
    due_date: document.getElementById('task-due-date').value || null,
    assigned_user_id: document.getElementById('task-assignee').value || null
  };

  const saveBtn = document.getElementById('task-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    if (currentTaskId) {
      await Api.put(`/tasks/${currentTaskId}`, payload);
      showToast('Task updated successfully.', 'success');
    } else {
      await Api.post('/tasks', payload);
      showToast('Task created successfully.', 'success');
    }
    closeTaskModal();
    loadTasks();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Task';
  }
});

// ---------------------------------------------------------------------
// Task delete modal
// ---------------------------------------------------------------------
const taskDeleteModal = document.getElementById('task-delete-modal');

document.getElementById('task-delete-modal-close').addEventListener('click', closeTaskDeleteModal);
document.getElementById('task-delete-cancel-btn').addEventListener('click', closeTaskDeleteModal);
taskDeleteModal.addEventListener('click', (e) => { if (e.target === taskDeleteModal) closeTaskDeleteModal(); });

function closeTaskDeleteModal() {
  taskDeleteModal.classList.remove('open');
  deleteTaskTargetId = null;
}

document.getElementById('task-delete-confirm-btn').addEventListener('click', async () => {
  if (!deleteTaskTargetId) return;
  const btn = document.getElementById('task-delete-confirm-btn');
  btn.disabled = true;
  btn.textContent = 'Deleting...';
  try {
    await Api.delete(`/tasks/${deleteTaskTargetId}`);
    showToast('Task deleted.', 'success');
    closeTaskDeleteModal();
    closeTaskModal();
    loadTasks();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Delete Task';
  }
});

// ---------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------
async function loadComments(taskId) {
  const list = document.getElementById('comment-list');
  list.innerHTML = '<div class="text-muted" style="font-size:12.5px;">Loading comments...</div>';
  try {
    const { comments } = await Api.get(`/comments/task/${taskId}`);
    if (comments.length === 0) {
      list.innerHTML = '<div class="text-muted" style="font-size:12.5px;">No comments yet. Be the first to add one.</div>';
      return;
    }
    list.innerHTML = comments.map(renderComment).join('');
  } catch (err) {
    list.innerHTML = '<div class="text-muted" style="font-size:12.5px;">Could not load comments.</div>';
  }
}

function renderComment(comment) {
  const isOwn = user && comment.user_id === user.id;
  return `
    <div class="comment-item">
      <div class="user-avatar" style="width:28px; height:28px; font-size:11px;">${getInitials(comment.user_name)}</div>
      <div class="comment-body">
        <div class="comment-head">
          <span class="comment-author">${escapeHtml(comment.user_name)}</span>
          <span class="comment-time">${formatDateTime(comment.created_at)}</span>
        </div>
        <div class="comment-text">${escapeHtml(comment.content)}</div>
        ${isOwn ? `<button class="comment-delete" onclick="deleteComment(${comment.id})">Delete</button>` : ''}
      </div>
    </div>
  `;
}

async function deleteComment(commentId) {
  try {
    await Api.delete(`/comments/${commentId}`);
    loadComments(currentTaskId);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

document.getElementById('comment-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('comment-input');
  const content = input.value.trim();
  if (!content || !currentTaskId) return;

  try {
    await Api.post('/comments', { task_id: currentTaskId, content });
    input.value = '';
    loadComments(currentTaskId);
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// ---------------------------------------------------------------------
// Edit / Delete project (header actions)
// ---------------------------------------------------------------------
const projectModal = document.getElementById('project-modal');
const projectForm = document.getElementById('project-form');

function openProjectEditModal() {
  document.getElementById('project-title').value = currentProject.title;
  document.getElementById('project-description').value = currentProject.description || '';
  document.getElementById('project-title-group').classList.remove('has-error');
  projectModal.classList.add('open');
}

document.getElementById('project-modal-close').addEventListener('click', () => projectModal.classList.remove('open'));
document.getElementById('project-cancel-btn').addEventListener('click', () => projectModal.classList.remove('open'));
projectModal.addEventListener('click', (e) => { if (e.target === projectModal) projectModal.classList.remove('open'); });

projectForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('project-title').value.trim();
  if (!title) {
    document.getElementById('project-title-group').classList.add('has-error');
    return;
  }
  const description = document.getElementById('project-description').value.trim();
  const saveBtn = document.getElementById('project-save-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    await Api.put(`/projects/${projectId}`, { title, description });
    showToast('Project updated successfully.', 'success');
    projectModal.classList.remove('open');
    loadProject();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Changes';
  }
});

function confirmDeleteProject() {
  if (!confirm('Delete this project and all of its tasks and comments? This cannot be undone.')) return;
  Api.delete(`/projects/${projectId}`)
    .then(() => {
      showToast('Project deleted.', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
    })
    .catch(err => showToast(err.message, 'error'));
}

// ---------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------
loadProject();
loadUsers();
loadTasks();

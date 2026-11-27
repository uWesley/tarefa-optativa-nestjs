const API_BASE_URL = 'http://localhost:3000';

const TASK_STATUS_ORDER = ['Pendente', 'Em andamento', 'Concluída'];
const USER_STATUS_ORDER = ['Ativo', 'Inativo'];

let feedbackTimer = null;

function showFeedback(message, type = 'success') {
  const banner = document.getElementById('feedback-message');
  banner.textContent = message;
  banner.className = `feedback ${type}`;

  if (feedbackTimer) {
    clearTimeout(feedbackTimer);
  }

  feedbackTimer = setTimeout(() => {
    banner.className = 'feedback hidden';
    banner.textContent = '';
  }, 4500);
}

async function apiRequest(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const errorMessage =
        typeof payload === 'object' && payload && payload.message
          ? payload.message
          : `Erro HTTP ${response.status}`;
      throw new Error(errorMessage);
    }

    return payload;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Não foi possível conectar ao servidor NestJS em http://localhost:3000.');
    }
    throw error;
  }
}

function getStatusBadgeClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'concluída' || normalized === 'concluida') return 'badge-done';
  if (normalized === 'em andamento') return 'badge-progress';
  if (normalized === 'ativo') return 'badge-active';
  if (normalized === 'inativo') return 'badge-inactive';
  return 'badge-pending';
}

function getNextStatus(currentStatus, statusList) {
  const index = statusList.indexOf(currentStatus);
  if (index === -1) return statusList[0];
  return statusList[(index + 1) % statusList.length];
}

function createButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `btn ${className}`;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function createField(labelText, inputElement) {
  const wrapper = document.createElement('div');
  wrapper.className = 'form-group';

  const label = document.createElement('label');
  label.textContent = labelText;

  wrapper.appendChild(label);
  wrapper.appendChild(inputElement);
  return wrapper;
}

function createSelect(optionsList, selectedValue) {
  const select = document.createElement('select');
  optionsList.forEach((optionValue) => {
    const option = document.createElement('option');
    option.value = optionValue;
    option.textContent = optionValue;
    if (optionValue === selectedValue) {
      option.selected = true;
    }
    select.appendChild(option);
  });
  return select;
}

function renderEmptyList(listElement, message) {
  const emptyItem = document.createElement('li');
  emptyItem.className = 'empty-state';
  emptyItem.textContent = message;
  listElement.appendChild(emptyItem);
}

function createRecordCard({ title, subtitle, id, status, onToggleStatus, onOpenEdit, onDelete }) {
  const item = document.createElement('li');
  item.className = 'record-item';

  const topRow = document.createElement('div');
  topRow.className = 'record-top';

  const info = document.createElement('div');
  info.className = 'record-info';

  const titleRow = document.createElement('div');
  titleRow.className = 'record-title-row';

  const titleEl = document.createElement('span');
  titleEl.className = 'record-title';
  titleEl.textContent = title;

  const badge = document.createElement('span');
  badge.className = `badge ${getStatusBadgeClass(status)}`;
  badge.textContent = status;

  titleRow.appendChild(titleEl);
  titleRow.appendChild(badge);

  const subtitleEl = document.createElement('p');
  subtitleEl.className = 'record-subtitle';
  subtitleEl.textContent = subtitle;

  const metaEl = document.createElement('span');
  metaEl.className = 'record-meta';
  metaEl.textContent = `ID: ${id}`;

  info.appendChild(titleRow);
  info.appendChild(subtitleEl);
  info.appendChild(metaEl);

  const actions = document.createElement('div');
  actions.className = 'record-actions';
  actions.appendChild(createButton('Alterar Status', 'btn-status', onToggleStatus));
  actions.appendChild(createButton('Editar', 'btn-edit', () => onOpenEdit(item)));
  actions.appendChild(createButton('Excluir', 'btn-delete', onDelete));

  topRow.appendChild(info);
  topRow.appendChild(actions);
  item.appendChild(topRow);

  return item;
}

function openInlineEditForm(cardElement, fieldsConfig, onSave) {
  const existingForm = cardElement.querySelector('.inline-edit-form');
  if (existingForm) {
    existingForm.remove();
    return;
  }

  const form = document.createElement('form');
  form.className = 'inline-edit-form';

  const row = document.createElement('div');
  row.className = 'form-row';

  const controls = {};

  fieldsConfig.forEach((field) => {
    let input;
    if (field.type === 'select') {
      input = createSelect(field.options, field.value);
    } else if (field.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = 2;
      input.value = field.value;
      input.required = Boolean(field.required);
    } else {
      input = document.createElement('input');
      input.type = 'text';
      input.value = field.value;
      input.required = Boolean(field.required);
    }

    controls[field.name] = input;
    const group = createField(field.label, input);
    if (field.small) {
      group.classList.add('form-group-small');
    }
    row.appendChild(group);
  });

  const actions = document.createElement('div');
  actions.className = 'form-actions';

  const cancelBtn = createButton('Cancelar', 'btn-cancel', () => {
    form.remove();
  });

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = 'Salvar Alterações';

  actions.appendChild(cancelBtn);
  actions.appendChild(saveBtn);

  form.appendChild(row);
  form.appendChild(actions);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const updatedValues = {};
    Object.keys(controls).forEach((key) => {
      updatedValues[key] = controls[key].value.trim();
    });
    await onSave(updatedValues);
  });

  cardElement.appendChild(form);
}

// =======================
// Módulo: Tasks (/tasks)
// =======================
async function loadTasks() {
  const listEl = document.getElementById('tasks-list');
  const countEl = document.getElementById('tasks-count');

  try {
    const tasks = await apiRequest('/tasks');
    listEl.replaceChildren();
    countEl.textContent = String(tasks.length);

    if (tasks.length === 0) {
      renderEmptyList(listEl, 'Nenhuma tarefa cadastrada no momento.');
      return;
    }

    tasks.forEach((task) => {
      const currentStatus = task.status || 'Pendente';

      const card = createRecordCard({
        title: task.title || '(Sem título)',
        subtitle: task.description || 'Sem descrição',
        id: task.id,
        status: currentStatus,
        onToggleStatus: async () => {
          const nextStatus = getNextStatus(currentStatus, TASK_STATUS_ORDER);
          await patchTaskStatus(task.id, nextStatus);
        },
        onOpenEdit: (cardEl) => {
          openInlineEditForm(
            cardEl,
            [
              { name: 'title', label: 'Título *', value: task.title || '', required: true },
              {
                name: 'status',
                label: 'Status',
                type: 'select',
                options: TASK_STATUS_ORDER,
                value: currentStatus,
                small: true,
              },
              {
                name: 'description',
                label: 'Descrição *',
                type: 'textarea',
                value: task.description || '',
                required: true,
              },
            ],
            async (values) => {
              await updateTask(task.id, values);
            },
          );
        },
        onDelete: async () => {
          await deleteTask(task.id);
        },
      });

      listEl.appendChild(card);
    });
  } catch (error) {
    showFeedback(`Erro ao carregar tarefas: ${error.message}`, 'error');
  }
}

async function createTask(event) {
  event.preventDefault();

  const titleInput = document.getElementById('task-title');
  const descriptionInput = document.getElementById('task-description');
  const statusSelect = document.getElementById('task-status');

  const payload = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusSelect.value,
  };

  if (!payload.title || !payload.description) {
    showFeedback('Preencha título e descrição para cadastrar a tarefa.', 'error');
    return;
  }

  try {
    await apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    titleInput.value = '';
    descriptionInput.value = '';
    statusSelect.value = 'Pendente';

    showFeedback('Tarefa cadastrada com sucesso!', 'success');
    await loadTasks();
  } catch (error) {
    showFeedback(`Erro ao cadastrar tarefa: ${error.message}`, 'error');
  }
}

async function updateTask(id, payload) {
  try {
    await apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    showFeedback('Tarefa atualizada com sucesso!', 'success');
    await loadTasks();
  } catch (error) {
    showFeedback(`Erro ao atualizar tarefa: ${error.message}`, 'error');
  }
}

async function patchTaskStatus(id, status) {
  try {
    await apiRequest(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    showFeedback(`Status da tarefa alterado para "${status}".`, 'success');
    await loadTasks();
  } catch (error) {
    showFeedback(`Erro ao alterar status da tarefa: ${error.message}`, 'error');
  }
}

async function deleteTask(id) {
  try {
    await apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });

    showFeedback('Tarefa excluída com sucesso!', 'success');
    await loadTasks();
  } catch (error) {
    showFeedback(`Erro ao excluir tarefa: ${error.message}`, 'error');
  }
}

// =======================
// Módulo: Users (/users)
// =======================
async function loadUsers() {
  const listEl = document.getElementById('users-list');
  const countEl = document.getElementById('users-count');

  try {
    const users = await apiRequest('/users');
    listEl.replaceChildren();
    countEl.textContent = String(users.length);

    if (users.length === 0) {
      renderEmptyList(listEl, 'Nenhum usuário cadastrado no momento.');
      return;
    }

    users.forEach((user) => {
      const currentStatus = user.status || 'Ativo';

      const card = createRecordCard({
        title: user.name || '(Sem nome)',
        subtitle: `Curso: ${user.course || 'Não informado'}`,
        id: user.id,
        status: currentStatus,
        onToggleStatus: async () => {
          const nextStatus = getNextStatus(currentStatus, USER_STATUS_ORDER);
          await patchUserStatus(user.id, nextStatus);
        },
        onOpenEdit: (cardEl) => {
          openInlineEditForm(
            cardEl,
            [
              { name: 'name', label: 'Nome *', value: user.name || '', required: true },
              { name: 'course', label: 'Curso *', value: user.course || '', required: true },
              {
                name: 'status',
                label: 'Status',
                type: 'select',
                options: USER_STATUS_ORDER,
                value: currentStatus,
                small: true,
              },
            ],
            async (values) => {
              await updateUser(user.id, values);
            },
          );
        },
        onDelete: async () => {
          await deleteUser(user.id);
        },
      });

      listEl.appendChild(card);
    });
  } catch (error) {
    showFeedback(`Erro ao carregar usuários: ${error.message}`, 'error');
  }
}

async function createUser(event) {
  event.preventDefault();

  const nameInput = document.getElementById('user-name');
  const courseInput = document.getElementById('user-course');
  const statusSelect = document.getElementById('user-status');

  const payload = {
    name: nameInput.value.trim(),
    course: courseInput.value.trim(),
    status: statusSelect.value,
  };

  if (!payload.name || !payload.course) {
    showFeedback('Preencha nome e curso para cadastrar o usuário.', 'error');
    return;
  }

  try {
    await apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    nameInput.value = '';
    courseInput.value = '';
    statusSelect.value = 'Ativo';

    showFeedback('Usuário cadastrado com sucesso!', 'success');
    await loadUsers();
  } catch (error) {
    showFeedback(`Erro ao cadastrar usuário: ${error.message}`, 'error');
  }
}

async function updateUser(id, payload) {
  try {
    await apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    showFeedback('Usuário atualizado com sucesso!', 'success');
    await loadUsers();
  } catch (error) {
    showFeedback(`Erro ao atualizar usuário: ${error.message}`, 'error');
  }
}

async function patchUserStatus(id, status) {
  try {
    await apiRequest(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    showFeedback(`Status do usuário alterado para "${status}".`, 'success');
    await loadUsers();
  } catch (error) {
    showFeedback(`Erro ao alterar status do usuário: ${error.message}`, 'error');
  }
}

async function deleteUser(id) {
  try {
    await apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });

    showFeedback('Usuário excluído com sucesso!', 'success');
    await loadUsers();
  } catch (error) {
    showFeedback(`Erro ao excluir usuário: ${error.message}`, 'error');
  }
}

// =======================
// Navegação por Abas & Inicialização
// =======================
function setupTabs() {
  const tabButtons = [
    document.getElementById('tab-tasks'),
    document.getElementById('tab-users'),
  ];
  const sections = [
    document.getElementById('tasks-section'),
    document.getElementById('users-section'),
  ];

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const targetId = button.dataset.target;

      tabButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      sections.forEach((section) => {
        if (section.id === targetId) {
          section.classList.remove('hidden');
        } else {
          section.classList.add('hidden');
        }
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();

  document.getElementById('task-form').addEventListener('submit', createTask);
  document.getElementById('refresh-tasks-btn').addEventListener('click', loadTasks);

  document.getElementById('user-form').addEventListener('submit', createUser);
  document.getElementById('refresh-users-btn').addEventListener('click', loadUsers);

  loadTasks();
  loadUsers();
});

// DreamQuest To-Do App Logic

// App State
const state = {
  tasks: [],
  categories: [
    { name: 'Work', color: 'hsl(255, 85%, 62%)' },
    { name: 'Personal', color: 'hsl(320, 80%, 60%)' },
    { name: 'Fitness', color: 'hsl(145, 75%, 43%)' },
    { name: 'Shopping', color: 'hsl(38, 92%, 52%)' },
    { name: 'Ideas', color: 'hsl(200, 85%, 55%)' }
  ],
  currentFilter: 'all', // 'all', 'active', 'completed', 'overdue'
  currentCategory: null, // string name or null
  searchQuery: '',
  sortBy: 'date-created-desc',
  theme: 'dark'
};

// DOM Elements
const elements = {
  themeToggle: document.getElementById('theme-toggle'),
  currentDateText: document.getElementById('current-date-text'),
  welcomeTitle: document.getElementById('welcome-title'),
  
  // Navigation / Badges
  navAll: document.getElementById('nav-all'),
  navActive: document.getElementById('nav-active'),
  navCompleted: document.getElementById('nav-completed'),
  navOverdue: document.getElementById('nav-overdue'),
  badgeAll: document.getElementById('badge-all'),
  badgeActive: document.getElementById('badge-active'),
  badgeCompleted: document.getElementById('badge-completed'),
  badgeOverdue: document.getElementById('badge-overdue'),
  categoriesContainer: document.getElementById('categories-container'),
  
  // Dashboard / Stats
  statProgressCircle: document.getElementById('stat-progress-circle'),
  progressPercentageLabel: document.getElementById('progress-percentage-label'),
  progressTextDesc: document.getElementById('progress-text-desc'),
  statPendingCount: document.getElementById('stat-pending-count'),
  statCompletedCount: document.getElementById('stat-completed-count'),
  
  // Controls
  taskSearchInput: document.getElementById('task-search-input'),
  sortSelector: document.getElementById('sort-selector'),
  addTaskBtn: document.getElementById('add-task-btn'),
  tasksViewportContainer: document.getElementById('tasks-viewport-container'),
  
  // Modal
  taskModal: document.getElementById('task-modal'),
  closeModalBtn: document.getElementById('close-modal-btn'),
  cancelTaskBtn: document.getElementById('cancel-task-btn'),
  taskForm: document.getElementById('task-form'),
  modalTitleHeading: document.getElementById('modal-title-heading'),
  submitTaskBtn: document.getElementById('submit-task-btn'),
  
  // Modal Fields
  editTaskId: document.getElementById('edit-task-id'),
  taskTitleInput: document.getElementById('task-title-input'),
  taskDescInput: document.getElementById('task-desc-input'),
  taskCategoryInput: document.getElementById('task-category-input'),
  taskDueInput: document.getElementById('task-due-input'),
  taskPriorityInput: document.getElementById('task-priority-input'),
  subtasksEditorList: document.getElementById('subtasks-editor-list'),
  addSubtaskFieldBtn: document.getElementById('add-subtask-field-btn'),
  
  // Toasts
  toastContainer: document.getElementById('toast-container')
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  setLiveDate();
  loadFromStorage();
  initTheme();
  setupEventListeners();
  populateCategoryDropdown();
  renderCategoriesSidebar();
  render();
});

// Set Today's Date in Header
function setLiveDate() {
  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  const today = new Date();
  elements.currentDateText.textContent = today.toLocaleDateString('en-US', options);
  
  // Dynamic greeting based on hour
  const hour = today.getHours();
  let greeting = 'DreamQuest Dashboard';
  if (hour < 12) greeting = 'Good Morning!';
  else if (hour < 18) greeting = 'Good Afternoon!';
  else greeting = 'Good Evening!';
  elements.welcomeTitle.textContent = greeting;
}

// -----------------------------------------------------------------
// State Management & Storage
// -----------------------------------------------------------------
function saveToStorage() {
  localStorage.setItem('dreamquest_tasks', JSON.stringify(state.tasks));
  localStorage.setItem('dreamquest_theme', state.theme);
}

function loadFromStorage() {
  const storedTasks = localStorage.getItem('dreamquest_tasks');
  if (storedTasks) {
    state.tasks = JSON.parse(storedTasks);
  } else {
    // Mock default tasks for a first-time stunning appearance
    state.tasks = [
      {
        id: 'mock-1',
        title: 'Launch DreamQuest Tasks App',
        desc: 'Review the glassmorphism layout and dynamic custom features.',
        priority: 'high',
        category: 'Work',
        dueDate: getOffsetDateString(0), // Today
        completed: true,
        subtasks: [
          { id: 'sub-1-1', title: 'Design HSL tokens', completed: true },
          { id: 'sub-1-2', title: 'Implement layout system', completed: true }
        ],
        dateCreated: Date.now() - 3600000 * 3
      },
      {
        id: 'mock-2',
        title: 'Plan morning fitness schedule',
        desc: 'Prepare workout checklist and recovery protocols.',
        priority: 'medium',
        category: 'Fitness',
        dueDate: getOffsetDateString(1), // Tomorrow
        completed: false,
        subtasks: [
          { id: 'sub-2-1', title: 'Stretch for 15 mins', completed: false },
          { id: 'sub-2-2', title: 'Cardio routine (5k)', completed: false }
        ],
        dateCreated: Date.now() - 3600000 * 2
      },
      {
        id: 'mock-3',
        title: 'Draft book reading notes',
        desc: 'Write notes on chapter 5 of Dreamreader.',
        priority: 'low',
        category: 'Ideas',
        dueDate: '',
        completed: false,
        subtasks: [],
        dateCreated: Date.now() - 3600000
      }
    ];
    saveToStorage();
  }
  
  const storedTheme = localStorage.getItem('dreamquest_theme');
  if (storedTheme) {
    state.theme = storedTheme;
  }
}

// Helper: Get formatted date string YYYY-MM-DD offset from today
function getOffsetDateString(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

// -----------------------------------------------------------------
// Theme Handling
// -----------------------------------------------------------------
function initTheme() {
  document.body.setAttribute('data-theme', state.theme);
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  initTheme();
  saveToStorage();
  showToast(`Switched to ${state.theme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
}

// -----------------------------------------------------------------
// Render UI
// -----------------------------------------------------------------
function render() {
  const filteredTasks = getFilteredAndSortedTasks();
  
  // Render Task List
  elements.tasksViewportContainer.innerHTML = '';
  
  if (filteredTasks.length === 0) {
    renderEmptyState();
  } else {
    filteredTasks.forEach(task => {
      const taskEl = createTaskElement(task);
      elements.tasksViewportContainer.appendChild(taskEl);
    });
  }
  
  // Render Navigation counters/badges
  updateNavBadges();
  
  // Render Dashboard stats
  updateStatsDashboard();
}

function renderEmptyState() {
  let emptyTitle = 'No tasks found';
  let emptyDesc = 'Try tweaking your filters or search query to find your items.';
  
  if (state.currentFilter === 'overdue') {
    emptyTitle = 'All clear!';
    emptyDesc = 'Excellent! You do not have any overdue tasks.';
  } else if (state.tasks.length === 0) {
    emptyTitle = 'Your quest is empty';
    emptyDesc = 'Create a new task to begin organizing your daily flow.';
  }
  
  elements.tasksViewportContainer.innerHTML = `
    <div class="empty-state">
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
      <h3>${emptyTitle}</h3>
      <p>${emptyDesc}</p>
      ${state.tasks.length === 0 ? `<button onclick="openAddTaskModal()" class="btn-primary" style="padding: 10px 16px; font-size: 13px;">Create Task</button>` : ''}
    </div>
  `;
}

function createTaskElement(task) {
  const isOverdue = checkIfOverdue(task);
  const totalSubtasks = task.subtasks.length;
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  
  const itemCard = document.createElement('article');
  itemCard.className = `task-item ${task.completed ? 'completed' : ''}`;
  itemCard.setAttribute('data-id', task.id);
  
  // Find category detail
  const categoryDetail = state.categories.find(c => c.name === task.category);
  const dotColor = categoryDetail ? categoryDetail.color : 'var(--text-dim)';
  
  // Format due date text
  let dateText = '';
  if (task.dueDate) {
    const d = new Date(task.dueDate + 'T00:00:00');
    dateText = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Render Subtasks list
  let subtasksHTML = '';
  if (totalSubtasks > 0) {
    subtasksHTML = `
      <div class="subtasks-wrapper">
        ${task.subtasks.map(st => `
          <div class="subtask-item ${st.completed ? 'completed' : ''}" data-sub-id="${st.id}">
            <label class="subtask-item-label">
              <input type="checkbox" ${st.completed ? 'checked' : ''} onchange="handleSubtaskToggle('${task.id}', '${st.id}')">
              <span class="subtask-checkmark"></span>
            </label>
            <span>${escapeHTML(st.title)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  itemCard.innerHTML = `
    <div class="task-main-row">
      <label class="checkbox-container">
        <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="handleTaskToggle('${task.id}')">
        <span class="checkmark"></span>
      </label>
      
      <div class="task-content">
        <h3 class="task-title">${escapeHTML(task.title)}</h3>
        ${task.desc ? `<p class="task-desc">${escapeHTML(task.desc)}</p>` : ''}
        
        <div class="task-meta">
          <!-- Priority -->
          <span class="priority-badge priority-${task.priority}">${task.priority}</span>
          
          <!-- Category -->
          <span class="category-tag">
            <span class="tag-color" style="background-color: ${dotColor}"></span>
            ${escapeHTML(task.category)}
          </span>
          
          <!-- Due Date -->
          ${task.dueDate ? `
            <span class="meta-item due-date ${isOverdue ? 'overdue' : ''}">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>${dateText}${isOverdue ? ' (Overdue)' : ''}</span>
            </span>
          ` : ''}

          <!-- Subtask Fraction -->
          ${totalSubtasks > 0 ? `
            <span class="meta-item">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>${completedSubtasks}/${totalSubtasks} Checklist</span>
            </span>
          ` : ''}
        </div>
      </div>
      
      <!-- Actions Panel -->
      <div class="task-actions">
        <button class="action-btn" onclick="openEditTaskModal('${task.id}')" aria-label="Edit task">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button class="action-btn delete-btn" onclick="handleTaskDelete('${task.id}')" aria-label="Delete task">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    </div>
    
    ${subtasksHTML}
  `;
  
  return itemCard;
}

// -----------------------------------------------------------------
// Helper Operations / Queries
// -----------------------------------------------------------------
function checkIfOverdue(task) {
  if (task.completed || !task.dueDate) return false;
  
  const todayStr = getOffsetDateString(0);
  return task.dueDate < todayStr;
}

function getFilteredAndSortedTasks() {
  let list = [...state.tasks];
  
  // 1. Search Query Filter
  if (state.searchQuery.trim() !== '') {
    const query = state.searchQuery.toLowerCase().trim();
    list = list.filter(t => t.title.toLowerCase().includes(query) || (t.desc && t.desc.toLowerCase().includes(query)));
  }
  
  // 2. Navigation Category / Mode Filter
  if (state.currentCategory) {
    list = list.filter(t => t.category === state.currentCategory);
  }
  
  // 3. Navigation Tab Filters
  switch (state.currentFilter) {
    case 'active':
      list = list.filter(t => !t.completed);
      break;
    case 'completed':
      list = list.filter(t => t.completed);
      break;
    case 'overdue':
      list = list.filter(t => checkIfOverdue(t));
      break;
    case 'all':
    default:
      break;
  }
  
  // 4. Sorting
  list.sort((a, b) => {
    switch (state.sortBy) {
      case 'date-created-asc':
        return a.dateCreated - b.dateCreated;
      case 'due-date-asc':
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      case 'priority-desc':
        return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
      case 'priority-asc':
        return getPriorityWeight(a.priority) - getPriorityWeight(b.priority);
      case 'date-created-desc':
      default:
        return b.dateCreated - a.dateCreated;
    }
  });
  
  return list;
}

function getPriorityWeight(p) {
  if (p === 'high') return 3;
  if (p === 'medium') return 2;
  return 1;
}

// -----------------------------------------------------------------
// UI Updates: Stats, Badges, Dropdowns
// -----------------------------------------------------------------
function updateNavBadges() {
  const allCount = state.tasks.length;
  const activeCount = state.tasks.filter(t => !t.completed).length;
  const completedCount = state.tasks.filter(t => t.completed).length;
  const overdueCount = state.tasks.filter(t => checkIfOverdue(t)).length;
  
  elements.badgeAll.textContent = allCount;
  elements.badgeActive.textContent = activeCount;
  elements.badgeCompleted.textContent = completedCount;
  elements.badgeOverdue.textContent = overdueCount;
  
  // Render / Update Categories Badges in Sidebar
  state.categories.forEach(cat => {
    const catBadge = document.getElementById(`cat-badge-${cat.name}`);
    if (catBadge) {
      const count = state.tasks.filter(t => t.category === cat.name).length;
      catBadge.textContent = count;
    }
  });
}

function updateStatsDashboard() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const active = total - completed;
  
  elements.statPendingCount.textContent = active;
  elements.statCompletedCount.textContent = completed;
  
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  elements.progressPercentageLabel.textContent = `${percent}%`;
  
  // Calculate stroke-dashoffset: total circumference is 226
  const strokeOffset = 226 - (percent / 100) * 226;
  elements.statProgressCircle.style.strokeDashoffset = strokeOffset;
  
  // Motivating text
  let desc = "Keep going! You're making progress on your tasks today.";
  if (total === 0) {
    desc = "No tasks listed. Click 'Add Task' to outline your goals.";
  } else if (percent === 100) {
    desc = "All quests complete! Outstanding job, enjoy your free time.";
  } else if (percent >= 70) {
    desc = "Almost there! Just a couple of steps left to cross the finish line.";
  } else if (percent >= 40) {
    desc = "Good steady pace! You are halfway through your items.";
  }
  elements.progressTextDesc.textContent = desc;
}

function populateCategoryDropdown() {
  elements.taskCategoryInput.innerHTML = state.categories.map(c => `
    <option value="${c.name}">${c.name}</option>
  `).join('');
}

function renderCategoriesSidebar() {
  elements.categoriesContainer.innerHTML = state.categories.map(c => `
    <div class="category-item ${state.currentCategory === c.name ? 'active' : ''}" onclick="handleCategoryFilterClick('${c.name}')">
      <div class="category-left">
        <span class="category-dot" style="background-color: ${c.color}"></span>
        <span>${escapeHTML(c.name)}</span>
      </div>
      <span id="cat-badge-${c.name}" class="badge">0</span>
    </div>
  `).join('');
}

// -----------------------------------------------------------------
// Event Handlers
// -----------------------------------------------------------------
function setupEventListeners() {
  // Theme Toggle
  elements.themeToggle.addEventListener('click', toggleTheme);
  
  // Nav Links clicks
  const navs = [elements.navAll, elements.navActive, elements.navCompleted, elements.navOverdue];
  navs.forEach(nav => {
    nav.addEventListener('click', (e) => {
      // Clear Active state from Nav links and Category links
      navs.forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.category-item').forEach(ci => ci.classList.remove('active'));
      
      nav.classList.add('active');
      state.currentFilter = nav.getAttribute('data-filter');
      state.currentCategory = null; // Clear category filter when clicking nav links
      render();
    });
  });
  
  // Search
  elements.taskSearchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    render();
  });
  
  // Sort
  elements.sortSelector.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    render();
  });
  
  // Open Add Task Modal
  elements.addTaskBtn.addEventListener('click', () => openAddTaskModal());
  
  // Close Modal Buttons
  elements.closeModalBtn.addEventListener('click', closeModal);
  elements.cancelTaskBtn.addEventListener('click', closeModal);
  
  // Subtask Add Button inside Modal
  elements.addSubtaskFieldBtn.addEventListener('click', () => addSubtaskField(''));
  
  // Priority Selection Buttons inside Modal
  document.querySelectorAll('.priority-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.priority-option').forEach(o => {
        o.classList.remove('selected');
        o.setAttribute('aria-checked', 'false');
      });
      opt.classList.add('selected');
      opt.setAttribute('aria-checked', 'true');
      elements.taskPriorityInput.value = opt.getAttribute('data-val');
    });
  });
  
  // Form submission
  elements.taskForm.addEventListener('submit', handleFormSubmit);
}

function handleCategoryFilterClick(categoryName) {
  // Clear Active state from main nav links and category links
  [elements.navAll, elements.navActive, elements.navCompleted, elements.navOverdue].forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.category-item').forEach(ci => ci.classList.remove('active'));
  
  // Find and activate the category sidebar item
  state.currentFilter = 'all'; // Default navigation filter
  
  if (state.currentCategory === categoryName) {
    // Toggle off
    state.currentCategory = null;
    elements.navAll.classList.add('active');
  } else {
    state.currentCategory = categoryName;
    renderCategoriesSidebar(); // Re-render to highlight active one
  }
  
  render();
}

// -----------------------------------------------------------------
// Task CRUD handlers called from UI elements
// -----------------------------------------------------------------
window.handleTaskToggle = function(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    
    // Automatically complete/uncomplete all subtasks
    task.subtasks.forEach(st => st.completed = task.completed);
    
    saveToStorage();
    render();
    showToast(task.completed ? 'Task completed!' : 'Task active', task.completed ? 'success' : 'info');
  }
};

window.handleSubtaskToggle = function(taskId, subtaskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    const subtask = task.subtasks.find(s => s.id === subtaskId);
    if (subtask) {
      subtask.completed = !subtask.completed;
      
      // If all subtasks are complete, keep task as is, but if any subtask is reactivated, or if all are completed, toggle core task appropriately based on user layout preference. Let's keep it simple: just update the subtask completion.
      const allDone = task.subtasks.every(s => s.completed);
      if (allDone && !task.completed) {
        task.completed = true;
        showToast('All checklist items complete!', 'success');
      } else if (!allDone && task.completed) {
        task.completed = false;
      }
      
      saveToStorage();
      render();
    }
  }
};

window.handleTaskDelete = function(taskId) {
  // Fade out anim
  const item = document.querySelector(`.task-item[data-id="${taskId}"]`);
  if (item) {
    item.style.transform = 'scale(0.9) translateY(20px)';
    item.style.opacity = '0';
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveToStorage();
      render();
      showToast('Task deleted successfully', 'warning');
    }, 250);
  }
};

// -----------------------------------------------------------------
// Modal Operations (Create & Edit Fields)
// -----------------------------------------------------------------
window.openAddTaskModal = function() {
  elements.modalTitleHeading.textContent = 'Create New Task';
  elements.submitTaskBtn.textContent = 'Create Task';
  elements.editTaskId.value = '';
  
  // Clear Fields
  elements.taskTitleInput.value = '';
  elements.taskDescInput.value = '';
  elements.taskDueInput.value = '';
  
  // Set default category to first one
  if (state.categories.length > 0) {
    elements.taskCategoryInput.value = state.categories[0].name;
  }
  
  // Set default priority
  document.querySelectorAll('.priority-option').forEach(o => {
    o.classList.remove('selected');
    o.setAttribute('aria-checked', 'false');
  });
  const lowOpt = document.querySelector('.priority-option[data-val="low"]');
  lowOpt.classList.add('selected');
  lowOpt.setAttribute('aria-checked', 'true');
  elements.taskPriorityInput.value = 'low';
  
  // Clear Subtasks List
  elements.subtasksEditorList.innerHTML = '';
  
  openModal();
};

window.openEditTaskModal = function(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  
  elements.modalTitleHeading.textContent = 'Edit Task Details';
  elements.submitTaskBtn.textContent = 'Save Changes';
  elements.editTaskId.value = taskId;
  
  elements.taskTitleInput.value = task.title;
  elements.taskDescInput.value = task.desc || '';
  elements.taskCategoryInput.value = task.category;
  elements.taskDueInput.value = task.dueDate || '';
  
  // Set priority
  document.querySelectorAll('.priority-option').forEach(o => {
    o.classList.remove('selected');
    o.setAttribute('aria-checked', 'false');
  });
  const pOpt = document.querySelector(`.priority-option[data-val="${task.priority}"]`);
  if (pOpt) {
    pOpt.classList.add('selected');
    pOpt.setAttribute('aria-checked', 'true');
  }
  elements.taskPriorityInput.value = task.priority;
  
  // Render Subtasks in editor
  elements.subtasksEditorList.innerHTML = '';
  task.subtasks.forEach(st => addSubtaskField(st.title));
  
  openModal();
};

function openModal() {
  elements.taskModal.classList.add('active');
  elements.taskTitleInput.focus();
}

function closeModal() {
  elements.taskModal.classList.remove('active');
}

function addSubtaskField(titleText = '') {
  const row = document.createElement('div');
  row.className = 'subtasks-editor-row';
  
  row.innerHTML = `
    <input type="text" class="subtask-editor-input" placeholder="Checklist details..." value="${escapeHTML(titleText)}" autocomplete="off">
    <button type="button" class="subtask-delete-btn" onclick="this.parentElement.remove()" aria-label="Delete subtask row">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;
  
  elements.subtasksEditorList.appendChild(row);
  // Auto-focus new field if it's empty
  if (titleText === '') {
    row.querySelector('.subtask-editor-input').focus();
  }
}

// Submit Form Handler
function handleFormSubmit(e) {
  e.preventDefault();
  
  const title = elements.taskTitleInput.value.trim();
  const desc = elements.taskDescInput.value.trim();
  const category = elements.taskCategoryInput.value;
  const dueDate = elements.taskDueInput.value;
  const priority = elements.taskPriorityInput.value;
  const editId = elements.editTaskId.value;
  
  if (!title) {
    showToast('Task title is required', 'danger');
    return;
  }
  
  // Gather subtasks
  const subtasksInputs = elements.subtasksEditorList.querySelectorAll('.subtask-editor-input');
  const subtasks = [];
  subtasksInputs.forEach((inp, idx) => {
    const text = inp.value.trim();
    if (text) {
      subtasks.push({
        id: `subtask-${Date.now()}-${idx}`,
        title: text,
        completed: false
      });
    }
  });
  
  if (editId) {
    // Edit existing task
    const taskIndex = state.tasks.findIndex(t => t.id === editId);
    if (taskIndex !== -1) {
      const existingSubtasks = state.tasks[taskIndex].subtasks;
      
      // Merge subtask completed states if titles match to preserve user checkmarks
      const mergedSubtasks = subtasks.map(newSt => {
        const matchingOld = existingSubtasks.find(oldSt => oldSt.title === newSt.title);
        return {
          ...newSt,
          completed: matchingOld ? matchingOld.completed : false
        };
      });
      
      state.tasks[taskIndex] = {
        ...state.tasks[taskIndex],
        title,
        desc,
        category,
        dueDate,
        priority,
        subtasks: mergedSubtasks
      };
      showToast('Task updated successfully', 'success');
    }
  } else {
    // Add new task
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      desc,
      category,
      dueDate,
      priority,
      completed: false,
      subtasks,
      dateCreated: Date.now()
    };
    state.tasks.push(newTask);
    showToast('New task added!', 'success');
  }
  
  saveToStorage();
  closeModal();
  render();
}

// -----------------------------------------------------------------
// Toast Notifications helper
// -----------------------------------------------------------------
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Select icon based on type
  let iconSVG = '';
  switch (type) {
    case 'success':
      iconSVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--success)"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      break;
    case 'danger':
      iconSVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--danger)"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
      break;
    case 'warning':
      iconSVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--warning)"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
      break;
    case 'info':
    default:
      iconSVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--primary)"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
      break;
  }
  
  toast.innerHTML = `
    ${iconSVG}
    <span class="toast-message">${message}</span>
    <button class="toast-close" type="button" aria-label="Close message">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;
  
  elements.toastContainer.appendChild(toast);
  
  // Close toast trigger
  toast.querySelector('.toast-close').addEventListener('click', () => {
    removeToast(toast);
  });
  
  // Auto-remove toast after 4s
  setTimeout(() => {
    removeToast(toast);
  }, 4000);
}

function removeToast(toast) {
  if (toast.parentElement) {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }
}

// -----------------------------------------------------------------
// Utilities
// -----------------------------------------------------------------
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

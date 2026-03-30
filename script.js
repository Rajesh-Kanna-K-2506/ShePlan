/* ===== DAILY LIFE PRODUCTIVITY - MAIN SCRIPT ===== */

// ── Storage helpers ──────────────────────────────────────────────────────────
const store = {
  get: (k) => JSON.parse(localStorage.getItem(k)),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

// ── Auth helpers ─────────────────────────────────────────────────────────────
function getUsers()        { return store.get('dlp_users') || []; }
function getCurrentUser()  { return store.get('dlp_current'); }
function setCurrentUser(u) { store.set('dlp_current', u); }

function requireAuth() {
  if (!getCurrentUser()) { window.location.href = 'index.html'; }
}

function logout() {
  localStorage.removeItem('dlp_current');
  window.location.href = 'index.html';
}

// ── Task helpers ─────────────────────────────────────────────────────────────
function getTasks() { return store.get('dlp_tasks') || []; }
function saveTasks(tasks) { store.set('dlp_tasks', tasks); }

function addTask(task) {
  const tasks = getTasks();
  task.id = Date.now().toString();
  task.createdAt = new Date().toISOString();
  task.completed = false;
  tasks.push(task);
  saveTasks(tasks);
  updateAnalytics();
  return task;
}

function deleteTask(id) {
  saveTasks(getTasks().filter(t => t.id !== id));
  updateAnalytics();
}

function toggleTask(id) {
  const tasks = getTasks();
  const t = tasks.find(t => t.id === id);
  if (t) { t.completed = !t.completed; t.completedAt = t.completed ? new Date().toISOString() : null; }
  saveTasks(tasks);
  updateAnalytics();
}

// ── Analytics helpers ────────────────────────────────────────────────────────
function updateAnalytics() {
  const tasks = getTasks();
  const total = tasks.length;
  const done  = tasks.filter(t => t.completed).length;
  const score = total ? Math.round((done / total) * 100) : 0;

  // Weekly data: count completions per day for last 7 days
  const weekly = Array(7).fill(0);
  const today  = new Date(); today.setHours(0,0,0,0);
  tasks.filter(t => t.completed && t.completedAt).forEach(t => {
    const d = new Date(t.completedAt); d.setHours(0,0,0,0);
    const diff = Math.floor((today - d) / 86400000);
    if (diff >= 0 && diff < 7) weekly[6 - diff]++;
  });

  store.set('dlp_analytics', { total, done, score, weekly });
}

function getAnalytics() {
  updateAnalytics();
  return store.get('dlp_analytics') || { total: 0, done: 0, score: 0, weekly: Array(7).fill(0) };
}

// ── Dark mode ────────────────────────────────────────────────────────────────
function initDarkMode() {
  const saved = localStorage.getItem('dlp_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateToggleBtn(saved);
}

function toggleDarkMode() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('dlp_theme', next);
  updateToggleBtn(next);
}

function updateToggleBtn(theme) {
  const btn = document.getElementById('darkToggle');
  if (btn) btn.innerHTML = theme === 'dark'
    ? '<i class="fas fa-sun"></i> Light'
    : '<i class="fas fa-moon"></i> Dark';
}

// ── Toast notifications ──────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.success}"></i><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('toast-out'); setTimeout(() => toast.remove(), 300); }, 3000);
}

// ── Sidebar mobile toggle ────────────────────────────────────────────────────
function initSidebar() {
  const toggle  = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  });
}

// ── Shared topbar setup ──────────────────────────────────────────────────────
function initTopbar(pageTitle, pageSubtitle) {
  const user = getCurrentUser();
  const nameEl = document.getElementById('welcomeName');
  if (nameEl && user) nameEl.textContent = user.name;
  const titleEl = document.getElementById('pageTitle');
  const subEl   = document.getElementById('pageSubtitle');
  if (titleEl) titleEl.textContent = pageTitle;
  if (subEl)   subEl.textContent   = pageSubtitle;
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
  const darkBtn = document.getElementById('darkToggle');
  if (darkBtn) darkBtn.addEventListener('click', toggleDarkMode);
}

// ── Motivational quotes ──────────────────────────────────────────────────────
const QUOTES = [
  { text: "She believed she could, so she did.", author: "R.S. Grey" },
  { text: "You are enough, a thousand times enough.", author: "Atticus" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "Small steps every day lead to big changes.", author: "Unknown" },
  { text: "Your only limit is your mind.", author: "Unknown" },
  { text: "Progress, not perfection.", author: "Unknown" },
];

function getDailyQuote() {
  const idx = new Date().getDate() % QUOTES.length;
  return QUOTES[idx];
}

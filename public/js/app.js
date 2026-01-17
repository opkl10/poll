// ===== State Management =====
const state = {
  user: null,
  currentView: 'dashboard',
  activeSurveys: [],
  allSurveys: [],
  users: [],
  currentSurvey: null,
  myVotes: {},
  employees: []
};

// ===== API Helper =====
async function api(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`/api${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'שגיאה בשרת');
  }

  return data;
}

// ===== Toast Notifications =====
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ===== Modal =====
function showModal(title, content) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-content').innerHTML = content;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ===== Auth Functions =====
async function checkAuth() {
  try {
    const data = await api('/auth/me');
    state.user = data.user;
    showMainPage();
  } catch (error) {
    showLoginPage();
  }
}

async function login(email, password) {
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    state.user = data.user;
    showMainPage();
    showToast('התחברת בהצלחה!', 'success');
  } catch (error) {
    document.getElementById('login-error').textContent = error.message;
  }
}

async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' });
    state.user = null;
    showLoginPage();
    showToast('התנתקת בהצלחה', 'info');
  } catch (error) {
    showToast('שגיאה בהתנתקות', 'error');
  }
}

// ===== Page Navigation =====
function showLoginPage() {
  document.getElementById('login-page').classList.add('active');
  document.getElementById('main-page').classList.remove('active');
}

function showMainPage() {
  document.getElementById('login-page').classList.remove('active');
  document.getElementById('main-page').classList.add('active');
  updateUserInfo();
  updateNavVisibility();
  switchView('dashboard');
}

function updateUserInfo() {
  const roleNames = {
    admin: 'מנהל מערכת',
    manager: 'מנהל',
    employee: 'עובד'
  };

  document.getElementById('user-info').innerHTML = `
    <strong>${state.user.name}</strong> | ${roleNames[state.user.role] || state.user.role}
  `;
}

function updateNavVisibility() {
  const isAdmin = state.user.role === 'admin';
  const isManager = ['admin', 'manager'].includes(state.user.role);

  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  document.querySelectorAll('.manager-only').forEach(el => {
    el.style.display = isManager ? '' : 'none';
  });
}

function switchView(viewName) {
  state.currentView = viewName;

  // Update nav buttons
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  // Update views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.toggle('active', view.id === `${viewName}-view`);
  });

  // Load view data
  loadViewData(viewName);
}

async function loadViewData(viewName) {
  switch (viewName) {
    case 'dashboard':
      await loadDashboard();
      break;
    case 'voting':
      await loadVotingView();
      break;
    case 'surveys':
      await loadSurveysManagement();
      break;
    case 'results':
      await loadResultsView();
      break;
    case 'users':
      await loadUsersManagement();
      break;
    case 'system':
      await loadSystemStats();
      break;
  }
}

// ===== Dashboard =====
async function loadDashboard() {
  try {
    const surveys = await api('/surveys/active');
    state.activeSurveys = surveys;

    document.getElementById('active-surveys-count').textContent = surveys.length;

    // Count my votes
    let totalVotes = 0;
    for (const survey of surveys) {
      try {
        const votes = await api(`/surveys/${survey.id}/my-votes`);
        totalVotes += votes.length;
      } catch (e) {}
    }
    document.getElementById('my-votes-count').textContent = totalVotes;

    // Render active surveys
    const container = document.getElementById('active-surveys-list');
    if (surveys.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">📋</div>
          <h4>אין סקרים פעילים כרגע</h4>
          <p>כשיפתח סקר חדש, הוא יופיע כאן</p>
        </div>
      `;
    } else {
      container.innerHTML = surveys.map(survey => `
        <div class="survey-card">
          <h4>${escapeHtml(survey.title)}</h4>
          <p>${escapeHtml(survey.description || '')}</p>
          <div class="survey-dates">
            תאריך סיום: ${formatDate(survey.end_date)}
          </div>
          <button class="btn btn-primary" onclick="goToVoting(${survey.id})">
            הצבע עכשיו
          </button>
        </div>
      `).join('');
    }
  } catch (error) {
    showToast('שגיאה בטעינת לוח הבקרה', 'error');
  }
}

function goToVoting(surveyId) {
  switchView('voting');
  setTimeout(() => loadSurveyForVoting(surveyId), 100);
}

// ===== Voting View =====
async function loadVotingView() {
  try {
    const surveys = await api('/surveys/active');
    state.activeSurveys = surveys;

    const container = document.getElementById('voting-surveys-list');
    const votingArea = document.getElementById('voting-area');

    if (surveys.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">🗳️</div>
          <h4>אין סקרים פתוחים להצבעה</h4>
          <p>בקרוב יפתחו סקרים חדשים</p>
        </div>
      `;
      votingArea.classList.add('hidden');
    } else {
      container.innerHTML = surveys.map(survey => `
        <div class="survey-list-item" onclick="loadSurveyForVoting(${survey.id})">
          <div>
            <h4>${escapeHtml(survey.title)}</h4>
            <p>${escapeHtml(survey.description || '')} | עד ${formatDate(survey.end_date)}</p>
          </div>
          <span class="nav-icon">◀</span>
        </div>
      `).join('');
    }
  } catch (error) {
    showToast('שגיאה בטעינת סקרים', 'error');
  }
}

async function loadSurveyForVoting(surveyId) {
  try {
    const survey = await api(`/surveys/${surveyId}`);
    state.currentSurvey = survey;

    const employees = await api('/users/employees');
    state.employees = employees.filter(e => e.id !== state.user.id);

    const myVotes = await api(`/surveys/${surveyId}/my-votes`);
    state.myVotes = {};
    myVotes.forEach(vote => {
      if (!state.myVotes[vote.category_id]) {
        state.myVotes[vote.category_id] = [];
      }
      state.myVotes[vote.category_id].push(vote);
    });

    renderVotingArea(survey);
  } catch (error) {
    showToast('שגיאה בטעינת הסקר', 'error');
  }
}

function renderVotingArea(survey) {
  const votingArea = document.getElementById('voting-area');
  votingArea.classList.remove('hidden');

  document.getElementById('survey-info').innerHTML = `
    <h3>${escapeHtml(survey.title)}</h3>
    <p>${escapeHtml(survey.description || '')}</p>
  `;

  const categoriesContainer = document.getElementById('categories-voting');
  categoriesContainer.innerHTML = survey.categories.map(category => {
    const myVotesInCategory = state.myVotes[category.id] || [];
    const votedForIds = myVotesInCategory.map(v => v.voted_for_id);

    return `
      <div class="category-section" data-category-id="${category.id}">
        <div class="category-header">
          <div>
            <h4>${escapeHtml(category.name)}</h4>
            <p class="text-muted">${escapeHtml(category.description || '')}</p>
          </div>
          <span class="votes-count">
            ${myVotesInCategory.length} / ${category.max_votes} הצבעות
          </span>
        </div>

        <div class="employees-grid">
          ${state.employees.map(emp => {
            const isVoted = votedForIds.includes(emp.id);
            const isDisabled = !isVoted && myVotesInCategory.length >= category.max_votes;

            return `
              <div class="employee-vote-card ${isVoted ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}"
                   onclick="toggleVote(${survey.id}, ${category.id}, ${emp.id}, ${category.max_votes})"
                   data-employee-id="${emp.id}">
                <div class="avatar">${getInitials(emp.name)}</div>
                <div class="name">${escapeHtml(emp.name)}</div>
                <div class="department">${escapeHtml(emp.department || '')}</div>
              </div>
            `;
          }).join('')}
        </div>

        ${myVotesInCategory.length > 0 ? `
          <div class="my-votes-section">
            <h5>ההצבעות שלי בקטגוריה זו:</h5>
            <div class="my-votes-list">
              ${myVotesInCategory.map(vote => `
                <span class="vote-chip">
                  ${escapeHtml(vote.voted_for_name)}
                  <button class="remove-vote" onclick="removeVote(${survey.id}, ${category.id}, ${vote.voted_for_id}); event.stopPropagation();">×</button>
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

async function toggleVote(surveyId, categoryId, employeeId, maxVotes) {
  const myVotesInCategory = state.myVotes[categoryId] || [];
  const isVoted = myVotesInCategory.some(v => v.voted_for_id === employeeId);

  if (isVoted) {
    await removeVote(surveyId, categoryId, employeeId);
  } else {
    if (myVotesInCategory.length >= maxVotes) {
      showToast(`ניתן להצביע לכל היותר ל-${maxVotes} עובדים בקטגוריה זו`, 'error');
      return;
    }
    await addVote(surveyId, categoryId, employeeId);
  }
}

async function addVote(surveyId, categoryId, employeeId) {
  try {
    await api('/votes', {
      method: 'POST',
      body: {
        survey_id: surveyId,
        category_id: categoryId,
        voted_for_id: employeeId
      }
    });
    showToast('ההצבעה נרשמה בהצלחה!', 'success');
    await loadSurveyForVoting(surveyId);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function removeVote(surveyId, categoryId, employeeId) {
  try {
    await api(`/votes/${surveyId}/${categoryId}/${employeeId}`, {
      method: 'DELETE'
    });
    showToast('ההצבעה בוטלה', 'info');
    await loadSurveyForVoting(surveyId);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ===== Surveys Management (Manager) =====
async function loadSurveysManagement() {
  try {
    const surveys = await api('/surveys');
    state.allSurveys = surveys;

    const container = document.getElementById('surveys-table-container');
    if (surveys.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">📋</div>
          <h4>אין סקרים במערכת</h4>
          <p>לחץ על "סקר חדש" כדי ליצור סקר ראשון</p>
        </div>
      `;
    } else {
      container.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>שם הסקר</th>
              <th>שנה</th>
              <th>תאריך התחלה</th>
              <th>תאריך סיום</th>
              <th>סטטוס</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            ${surveys.map(survey => `
              <tr>
                <td><strong>${escapeHtml(survey.title)}</strong></td>
                <td>${survey.year}</td>
                <td>${formatDate(survey.start_date)}</td>
                <td>${formatDate(survey.end_date)}</td>
                <td>
                  <span class="badge ${survey.is_active ? 'badge-active' : 'badge-inactive'}">
                    ${survey.is_active ? 'פעיל' : 'לא פעיל'}
                  </span>
                </td>
                <td class="actions">
                  <button class="btn btn-sm btn-outline" onclick="editSurvey(${survey.id})">ערוך</button>
                  <button class="btn btn-sm btn-secondary" onclick="manageSurveyCategories(${survey.id})">קטגוריות</button>
                  <button class="btn btn-sm ${survey.is_active ? 'btn-danger' : 'btn-success'}"
                          onclick="toggleSurvey(${survey.id})">
                    ${survey.is_active ? 'השבת' : 'הפעל'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  } catch (error) {
    showToast('שגיאה בטעינת סקרים', 'error');
  }
}

function showCreateSurveyModal() {
  const currentYear = new Date().getFullYear();
  const today = new Date().toISOString().split('T')[0];

  showModal('יצירת סקר חדש', `
    <form id="create-survey-form">
      <div class="form-group">
        <label>שם הסקר</label>
        <input type="text" name="title" required placeholder="לדוגמה: סקר עובד השנה ${currentYear}">
      </div>
      <div class="form-group">
        <label>תיאור</label>
        <textarea name="description" placeholder="תיאור הסקר..."></textarea>
      </div>
      <div class="form-group">
        <label>שנה</label>
        <input type="number" name="year" value="${currentYear}" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>תאריך התחלה</label>
          <input type="date" name="start_date" value="${today}" required>
        </div>
        <div class="form-group">
          <label>תאריך סיום</label>
          <input type="date" name="end_date" required>
        </div>
      </div>

      <h4 style="margin: 20px 0 10px;">קטגוריות דירוג</h4>
      <div id="categories-list">
        <div class="form-group category-item">
          <input type="text" name="category_name[]" placeholder="שם קטגוריה (לדוגמה: עובד השנה)" required>
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="addCategoryField()">+ הוסף קטגוריה</button>

      <div class="modal-actions">
        <button type="button" class="btn btn-outline" onclick="hideModal()">ביטול</button>
        <button type="submit" class="btn btn-primary">צור סקר</button>
      </div>
    </form>
  `);

  document.getElementById('create-survey-form').onsubmit = createSurvey;
}

function addCategoryField() {
  const container = document.getElementById('categories-list');
  const div = document.createElement('div');
  div.className = 'form-group category-item';
  div.innerHTML = `
    <input type="text" name="category_name[]" placeholder="שם קטגוריה" required>
  `;
  container.appendChild(div);
}

async function createSurvey(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);

  const categoryNames = formData.getAll('category_name[]');
  const categories = categoryNames.map(name => ({
    name,
    description: '',
    max_votes: 3
  }));

  try {
    await api('/surveys', {
      method: 'POST',
      body: {
        title: formData.get('title'),
        description: formData.get('description'),
        year: parseInt(formData.get('year')),
        start_date: formData.get('start_date'),
        end_date: formData.get('end_date'),
        categories
      }
    });
    hideModal();
    showToast('הסקר נוצר בהצלחה!', 'success');
    loadSurveysManagement();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function editSurvey(surveyId) {
  try {
    const survey = await api(`/surveys/${surveyId}`);

    showModal('עריכת סקר', `
      <form id="edit-survey-form">
        <div class="form-group">
          <label>שם הסקר</label>
          <input type="text" name="title" value="${escapeHtml(survey.title)}" required>
        </div>
        <div class="form-group">
          <label>תיאור</label>
          <textarea name="description">${escapeHtml(survey.description || '')}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>תאריך התחלה</label>
            <input type="date" name="start_date" value="${survey.start_date.split('T')[0]}" required>
          </div>
          <div class="form-group">
            <label>תאריך סיום</label>
            <input type="date" name="end_date" value="${survey.end_date.split('T')[0]}" required>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" onclick="hideModal()">ביטול</button>
          <button type="submit" class="btn btn-primary">שמור שינויים</button>
        </div>
      </form>
    `);

    document.getElementById('edit-survey-form').onsubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);

      try {
        await api(`/surveys/${surveyId}`, {
          method: 'PUT',
          body: {
            title: formData.get('title'),
            description: formData.get('description'),
            start_date: formData.get('start_date'),
            end_date: formData.get('end_date')
          }
        });
        hideModal();
        showToast('הסקר עודכן בהצלחה!', 'success');
        loadSurveysManagement();
      } catch (error) {
        showToast(error.message, 'error');
      }
    };
  } catch (error) {
    showToast('שגיאה בטעינת הסקר', 'error');
  }
}

async function manageSurveyCategories(surveyId) {
  try {
    const survey = await api(`/surveys/${surveyId}`);

    showModal(`ניהול קטגוריות - ${survey.title}`, `
      <div id="categories-manager">
        <div id="existing-categories">
          ${survey.categories.map(cat => `
            <div class="form-group" style="display: flex; gap: 10px; align-items: center;">
              <input type="text" value="${escapeHtml(cat.name)}" style="flex: 1;" id="cat-${cat.id}">
              <input type="number" value="${cat.max_votes}" style="width: 80px;" title="מקסימום הצבעות" id="cat-max-${cat.id}">
              <button type="button" class="btn btn-sm btn-success" onclick="updateCategory(${cat.id})">שמור</button>
              <button type="button" class="btn btn-sm btn-danger" onclick="deleteCategory(${cat.id}, ${surveyId})">מחק</button>
            </div>
          `).join('')}
        </div>

        <hr style="margin: 20px 0;">

        <h4>הוספת קטגוריה חדשה</h4>
        <form id="add-category-form" style="display: flex; gap: 10px; align-items: flex-end;">
          <div class="form-group" style="flex: 1; margin-bottom: 0;">
            <label>שם הקטגוריה</label>
            <input type="text" name="name" required>
          </div>
          <div class="form-group" style="width: 100px; margin-bottom: 0;">
            <label>מקס. הצבעות</label>
            <input type="number" name="max_votes" value="3" min="1">
          </div>
          <button type="submit" class="btn btn-primary">הוסף</button>
        </form>
      </div>
    `);

    document.getElementById('add-category-form').onsubmit = async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);

      try {
        await api(`/surveys/${surveyId}/categories`, {
          method: 'POST',
          body: {
            name: formData.get('name'),
            max_votes: parseInt(formData.get('max_votes'))
          }
        });
        showToast('קטגוריה נוספה בהצלחה!', 'success');
        manageSurveyCategories(surveyId);
      } catch (error) {
        showToast(error.message, 'error');
      }
    };
  } catch (error) {
    showToast('שגיאה בטעינת קטגוריות', 'error');
  }
}

async function updateCategory(categoryId) {
  const name = document.getElementById(`cat-${categoryId}`).value;
  const maxVotes = document.getElementById(`cat-max-${categoryId}`).value;

  try {
    await api(`/categories/${categoryId}`, {
      method: 'PUT',
      body: { name, max_votes: parseInt(maxVotes) }
    });
    showToast('קטגוריה עודכנה בהצלחה!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteCategory(categoryId, surveyId) {
  if (!confirm('האם למחוק את הקטגוריה? כל ההצבעות בקטגוריה זו יימחקו!')) return;

  try {
    await api(`/categories/${categoryId}`, { method: 'DELETE' });
    showToast('קטגוריה נמחקה', 'info');
    manageSurveyCategories(surveyId);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function toggleSurvey(surveyId) {
  try {
    await api(`/surveys/${surveyId}/toggle`, { method: 'PUT' });
    showToast('סטטוס הסקר שונה', 'success');
    loadSurveysManagement();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ===== Results View =====
async function loadResultsView() {
  try {
    const surveys = await api('/surveys');
    state.allSurveys = surveys;

    const dropdown = document.getElementById('results-survey-dropdown');
    dropdown.innerHTML = `
      <option value="">-- בחר סקר --</option>
      ${surveys.map(s => `<option value="${s.id}">${escapeHtml(s.title)} (${s.year})</option>`).join('')}
    `;

    dropdown.onchange = () => {
      if (dropdown.value) {
        loadSurveyResults(dropdown.value);
      } else {
        document.getElementById('results-content').innerHTML = '';
      }
    };
  } catch (error) {
    showToast('שגיאה בטעינת תוצאות', 'error');
  }
}

async function loadSurveyResults(surveyId) {
  try {
    const results = await api(`/surveys/${surveyId}/results`);

    const container = document.getElementById('results-content');
    container.innerHTML = `
      <div class="participation-stats">
        <h4>סטטיסטיקות השתתפות</h4>
        <p>${results.participation.total_voters} מתוך ${results.participation.total_employees} עובדים הצביעו
           (${Math.round((results.participation.total_voters / results.participation.total_employees) * 100) || 0}%)</p>
      </div>

      ${results.categories.map(cat => `
        <div class="results-category">
          <h4>${escapeHtml(cat.category.name)}</h4>
          <div class="results-list">
            ${cat.employees.length === 0 ? '<p class="text-muted">אין הצבעות בקטגוריה זו</p>' : ''}
            ${cat.employees.map((emp, index) => `
              <div class="result-item">
                <div class="result-rank ${index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : ''}">
                  ${index + 1}
                </div>
                <div class="result-info">
                  <div class="name">${escapeHtml(emp.name)}</div>
                  <div class="department">${escapeHtml(emp.department || '')}</div>
                </div>
                <div class="result-votes">${emp.vote_count} קולות</div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    `;
  } catch (error) {
    showToast('שגיאה בטעינת תוצאות', 'error');
  }
}

// ===== Users Management (Admin) =====
async function loadUsersManagement() {
  try {
    const users = await api('/users');
    state.users = users;

    const roleNames = { admin: 'מנהל מערכת', manager: 'מנהל', employee: 'עובד' };

    const container = document.getElementById('users-table-container');
    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>שם</th>
            <th>אימייל</th>
            <th>תפקיד</th>
            <th>מחלקה</th>
            <th>סטטוס</th>
            <th>פעולות</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(user => `
            <tr>
              <td><strong>${escapeHtml(user.name)}</strong></td>
              <td>${escapeHtml(user.email)}</td>
              <td>
                <span class="badge badge-${user.role}">
                  ${roleNames[user.role] || user.role}
                </span>
              </td>
              <td>${escapeHtml(user.department || '-')}</td>
              <td>
                <span class="badge ${user.is_active ? 'badge-active' : 'badge-inactive'}">
                  ${user.is_active ? 'פעיל' : 'לא פעיל'}
                </span>
              </td>
              <td class="actions">
                <button class="btn btn-sm btn-outline" onclick="editUser(${user.id})">ערוך</button>
                <button class="btn btn-sm btn-secondary" onclick="changePassword(${user.id})">סיסמה</button>
                <button class="btn btn-sm ${user.is_active ? 'btn-danger' : 'btn-success'}"
                        onclick="toggleUser(${user.id})"
                        ${user.id === state.user.id ? 'disabled' : ''}>
                  ${user.is_active ? 'השבת' : 'הפעל'}
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    showToast('שגיאה בטעינת משתמשים', 'error');
  }
}

function showCreateUserModal() {
  showModal('יצירת משתמש חדש', `
    <form id="create-user-form">
      <div class="form-group">
        <label>שם מלא</label>
        <input type="text" name="name" required>
      </div>
      <div class="form-group">
        <label>אימייל</label>
        <input type="email" name="email" required>
      </div>
      <div class="form-group">
        <label>סיסמה</label>
        <input type="password" name="password" required minlength="6">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>תפקיד</label>
          <select name="role">
            <option value="employee">עובד</option>
            <option value="manager">מנהל</option>
            <option value="admin">מנהל מערכת</option>
          </select>
        </div>
        <div class="form-group">
          <label>מחלקה</label>
          <input type="text" name="department">
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-outline" onclick="hideModal()">ביטול</button>
        <button type="submit" class="btn btn-primary">צור משתמש</button>
      </div>
    </form>
  `);

  document.getElementById('create-user-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      await api('/users', {
        method: 'POST',
        body: {
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password'),
          role: formData.get('role'),
          department: formData.get('department')
        }
      });
      hideModal();
      showToast('המשתמש נוצר בהצלחה!', 'success');
      loadUsersManagement();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };
}

async function editUser(userId) {
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  showModal('עריכת משתמש', `
    <form id="edit-user-form">
      <div class="form-group">
        <label>שם מלא</label>
        <input type="text" name="name" value="${escapeHtml(user.name)}" required>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>תפקיד</label>
          <select name="role">
            <option value="employee" ${user.role === 'employee' ? 'selected' : ''}>עובד</option>
            <option value="manager" ${user.role === 'manager' ? 'selected' : ''}>מנהל</option>
            <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>מנהל מערכת</option>
          </select>
        </div>
        <div class="form-group">
          <label>מחלקה</label>
          <input type="text" name="department" value="${escapeHtml(user.department || '')}">
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-outline" onclick="hideModal()">ביטול</button>
        <button type="submit" class="btn btn-primary">שמור שינויים</button>
      </div>
    </form>
  `);

  document.getElementById('edit-user-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      await api(`/users/${userId}`, {
        method: 'PUT',
        body: {
          name: formData.get('name'),
          role: formData.get('role'),
          department: formData.get('department')
        }
      });
      hideModal();
      showToast('המשתמש עודכן בהצלחה!', 'success');
      loadUsersManagement();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };
}

function changePassword(userId) {
  showModal('שינוי סיסמה', `
    <form id="change-password-form">
      <div class="form-group">
        <label>סיסמה חדשה</label>
        <input type="password" name="password" required minlength="6">
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-outline" onclick="hideModal()">ביטול</button>
        <button type="submit" class="btn btn-primary">שנה סיסמה</button>
      </div>
    </form>
  `);

  document.getElementById('change-password-form').onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      await api(`/users/${userId}/password`, {
        method: 'PUT',
        body: { password: formData.get('password') }
      });
      hideModal();
      showToast('הסיסמה שונתה בהצלחה!', 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };
}

async function toggleUser(userId) {
  try {
    await api(`/users/${userId}/toggle`, { method: 'PUT' });
    showToast('סטטוס המשתמש שונה', 'success');
    loadUsersManagement();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ===== System Stats =====
async function loadSystemStats() {
  try {
    const stats = await api('/stats');

    const usersByRole = {};
    stats.users.forEach(u => usersByRole[u.role] = u.count);

    document.getElementById('system-stats-content').innerHTML = `
      <div class="stats-grid">
        <div class="stat-item">
          <div class="number">${usersByRole.admin || 0}</div>
          <div class="label">מנהלי מערכת</div>
        </div>
        <div class="stat-item">
          <div class="number">${usersByRole.manager || 0}</div>
          <div class="label">מנהלים</div>
        </div>
        <div class="stat-item">
          <div class="number">${usersByRole.employee || 0}</div>
          <div class="label">עובדים</div>
        </div>
        <div class="stat-item">
          <div class="number">${stats.surveys.total}</div>
          <div class="label">סה"כ סקרים</div>
        </div>
        <div class="stat-item">
          <div class="number">${stats.surveys.active}</div>
          <div class="label">סקרים פעילים</div>
        </div>
        <div class="stat-item">
          <div class="number">${stats.totalVotes}</div>
          <div class="label">סה"כ הצבעות</div>
        </div>
      </div>
    `;
  } catch (error) {
    showToast('שגיאה בטעינת סטטיסטיקות', 'error');
  }
}

// ===== Utility Functions =====
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('he-IL');
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2);
}

// ===== Event Listeners =====
document.addEventListener('DOMContentLoaded', () => {
  // Login form
  document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    login(email, password);
  };

  // Logout button
  document.getElementById('logout-btn').onclick = logout;

  // Navigation
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  // Modal close
  document.querySelector('.modal-close').onclick = hideModal;
  document.getElementById('modal-overlay').onclick = (e) => {
    if (e.target === e.currentTarget) hideModal();
  };

  // Create buttons
  document.getElementById('create-survey-btn').onclick = showCreateSurveyModal;
  document.getElementById('create-user-btn').onclick = showCreateUserModal;

  // Check auth
  checkAuth();
});

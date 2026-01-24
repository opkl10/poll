// ========================================
// Authentication System
// ========================================

// קוד מנהל ברירת מחדל - שנה אותו לקוד סודי משלך!
const ADMIN_CODE = 'admin2025';

document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    if (isLoggedIn() && window.location.pathname.includes('login.html')) {
        window.location.href = 'admin.html';
        return;
    }

    initAuthForms();
    initFormSwitching();
});

// ========================================
// Form Initialization
// ========================================
function initAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

function initFormSwitching() {
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (showRegister) {
        showRegister.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        });
    }

    if (showLogin) {
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
        });
    }
}

// ========================================
// Login Handler
// ========================================
function handleLogin(e) {
    e.preventDefault();
    const errorEl = document.getElementById('loginError');
    errorEl.textContent = '';

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    const users = getUsers();
    const user = users.find(u => u.username === username);

    if (!user) {
        errorEl.textContent = 'שם משתמש לא קיים';
        return;
    }

    if (user.password !== hashPassword(password)) {
        errorEl.textContent = 'סיסמה שגויה';
        return;
    }

    // Login successful
    const session = {
        userId: user.id,
        username: user.username,
        fullName: user.fullName,
        isAdmin: user.isAdmin,
        loginTime: new Date().toISOString()
    };

    localStorage.setItem('currentUser', JSON.stringify(session));
    window.location.href = 'admin.html';
}

// ========================================
// Register Handler
// ========================================
function handleRegister(e) {
    e.preventDefault();
    const errorEl = document.getElementById('registerError');
    errorEl.textContent = '';

    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const adminCode = document.getElementById('regAdminCode').value;

    // Validations
    if (password !== confirmPassword) {
        errorEl.textContent = 'הסיסמאות אינן תואמות';
        return;
    }

    if (password.length < 6) {
        errorEl.textContent = 'הסיסמה חייבת להכיל לפחות 6 תווים';
        return;
    }

    if (adminCode !== ADMIN_CODE) {
        errorEl.textContent = 'קוד מנהל שגוי';
        return;
    }

    const users = getUsers();

    // Check if username exists
    if (users.find(u => u.username === username)) {
        errorEl.textContent = 'שם המשתמש כבר קיים';
        return;
    }

    // Check if email exists
    if (users.find(u => u.email === email)) {
        errorEl.textContent = 'האימייל כבר רשום במערכת';
        return;
    }

    // Create new user
    const newUser = {
        id: Date.now().toString(),
        fullName,
        username,
        email,
        password: hashPassword(password),
        isAdmin: true,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Auto login
    const session = {
        userId: newUser.id,
        username: newUser.username,
        fullName: newUser.fullName,
        isAdmin: newUser.isAdmin,
        loginTime: new Date().toISOString()
    };

    localStorage.setItem('currentUser', JSON.stringify(session));
    window.location.href = 'admin.html';
}

// ========================================
// Helper Functions
// ========================================
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

function isLoggedIn() {
    const user = localStorage.getItem('currentUser');
    return user !== null;
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.isAdmin;
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Simple hash function (for demo purposes - use proper hashing in production)
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

// ========================================
// Auth Check for Protected Pages
// ========================================
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function requireAdmin() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    if (!isAdmin()) {
        alert('אין לך הרשאות גישה לעמוד זה');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

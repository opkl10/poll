// ========================================
// Admin Panel JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (!requireAdmin()) {
        return;
    }

    // Display user info
    displayUserInfo();
    initLogout();

    // Initialize admin panel
    initTabs();
    loadSiteContent();
    loadServices();
    loadPosts();
    loadContactInfo();
    loadPortfolio();
    initForms();
    initModal();
});

// ========================================
// User Info & Logout
// ========================================
function displayUserInfo() {
    const user = getCurrentUser();
    const welcomeEl = document.getElementById('adminWelcome');
    if (welcomeEl && user) {
        welcomeEl.textContent = `שלום, ${user.fullName}`;
    }
}

function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('האם להתנתק?')) {
                logout();
            }
        });
    }
}

// ========================================
// Tab Navigation
// ========================================
function initTabs() {
    const tabs = document.querySelectorAll('.tab-link');
    const sections = document.querySelectorAll('.admin-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active from all
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));

            // Add active to clicked
            tab.classList.add('active');
            const targetSection = document.getElementById(`${tab.dataset.tab}-section`);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// ========================================
// Site Content Management
// ========================================
function loadSiteContent() {
    const content = getSiteContent();

    document.getElementById('heroTitle1').value = content.heroTitle1 || 'כתיבת תוכן ובניית אתרים';
    document.getElementById('heroTitle2').value = content.heroTitle2 || 'שמביאים תוצאות';
    document.getElementById('heroText').value = content.heroText || 'אני עוזר לעסקים לבנות נוכחות דיגיטלית חזקה באמצעות תוכן איכותי ואתרים מרשימים';
    document.getElementById('aboutP1').value = content.aboutP1 || 'שמי עומר אוקון, ואני מתמחה בכתיבת תוכן שיווקי ובניית אתרים מקצועיים.';
    document.getElementById('aboutP2').value = content.aboutP2 || 'אני מאמין שכל עסק ראוי לנוכחות דיגיטלית שמשקפת את הייחודיות שלו.';
    document.getElementById('aboutP3').value = content.aboutP3 || 'הגישה שלי משלבת יצירתיות עם חשיבה אסטרטגית.';
}

function getSiteContent() {
    const content = localStorage.getItem('siteContent');
    return content ? JSON.parse(content) : {};
}

function saveSiteContent(data) {
    localStorage.setItem('siteContent', JSON.stringify(data));
}

// ========================================
// Services Management
// ========================================
function loadServices() {
    const services = getServices();
    const container = document.getElementById('servicesList');

    if (services.length === 0) {
        container.innerHTML = '<p class="empty-message">אין שירותים. לחץ על "הוסף שירות" להוספת שירות חדש.</p>';
        return;
    }

    container.innerHTML = services.map((service, index) => `
        <div class="admin-card">
            <div class="admin-card-icon">${service.icon}</div>
            <div class="admin-card-content">
                <h4>${service.title}</h4>
                <p>${service.description}</p>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-service" data-index="${index}">✏️</button>
                <button class="btn-icon delete-service" data-index="${index}">🗑️</button>
            </div>
        </div>
    `).join('');

    // Add event listeners
    document.querySelectorAll('.edit-service').forEach(btn => {
        btn.addEventListener('click', () => editService(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-service').forEach(btn => {
        btn.addEventListener('click', () => deleteService(parseInt(btn.dataset.index)));
    });

    // Add service button
    document.getElementById('addService').onclick = () => openServiceModal();
}

function getServices() {
    const services = localStorage.getItem('services');
    if (services) return JSON.parse(services);

    // Default services
    const defaultServices = [
        { icon: '✍️', title: 'כתיבת תוכן', description: 'תוכן שיווקי, מאמרים לבלוג, תוכן לאתרים ורשתות חברתיות.' },
        { icon: '💻', title: 'בניית אתרים', description: 'אתרים מותאמים אישית, מהירים ורספונסיביים.' },
        { icon: '🎨', title: 'עיצוב ומיתוג', description: 'זהות ויזואלית שתגרום לעסק שלכם לבלוט.' },
        { icon: '📈', title: 'אופטימיזציה לחיפוש', description: 'תוכן ואתרים מותאמים למנועי חיפוש.' }
    ];
    localStorage.setItem('services', JSON.stringify(defaultServices));
    return defaultServices;
}

function saveServices(services) {
    localStorage.setItem('services', JSON.stringify(services));
}

function openServiceModal(index = null) {
    const services = getServices();
    const service = index !== null ? services[index] : { icon: '', title: '', description: '' };
    const isEdit = index !== null;

    document.getElementById('modalTitle').textContent = isEdit ? 'עריכת שירות' : 'הוספת שירות';
    document.getElementById('modalBody').innerHTML = `
        <form id="serviceForm">
            <div class="form-group">
                <label>אייקון (אימוג'י)</label>
                <input type="text" name="icon" value="${service.icon}" placeholder="לדוגמה: ✍️" required>
            </div>
            <div class="form-group">
                <label>שם השירות</label>
                <input type="text" name="title" value="${service.title}" required>
            </div>
            <div class="form-group">
                <label>תיאור</label>
                <textarea name="description" rows="3" required>${service.description}</textarea>
            </div>
            <input type="hidden" name="index" value="${index !== null ? index : ''}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'הוסף שירות'}</button>
        </form>
    `;

    openModal();

    document.getElementById('serviceForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newService = {
            icon: formData.get('icon'),
            title: formData.get('title'),
            description: formData.get('description')
        };

        const services = getServices();
        const idx = formData.get('index');

        if (idx !== '') {
            services[parseInt(idx)] = newService;
        } else {
            services.push(newService);
        }

        saveServices(services);
        closeModal();
        loadServices();
        showNotification('השירות נשמר בהצלחה');
    });
}

function editService(index) {
    openServiceModal(index);
}

function deleteService(index) {
    if (confirm('האם למחוק את השירות?')) {
        const services = getServices();
        services.splice(index, 1);
        saveServices(services);
        loadServices();
        showNotification('השירות נמחק');
    }
}

// ========================================
// Blog Posts Management
// ========================================
function loadPosts() {
    const posts = getPosts();
    const container = document.getElementById('postsList');

    if (posts.length === 0) {
        container.innerHTML = '<p class="empty-message">אין פוסטים. לחץ על "פוסט חדש" להוספת פוסט.</p>';
        return;
    }

    container.innerHTML = posts.map((post, index) => `
        <div class="admin-card">
            <div class="admin-card-content">
                <span class="admin-card-badge">${post.category || 'כללי'}</span>
                <h4>${post.title}</h4>
                <p class="admin-card-date">${formatDate(post.date)}</p>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-post" data-id="${post.id}">✏️</button>
                <button class="btn-icon delete-post" data-id="${post.id}">🗑️</button>
            </div>
        </div>
    `).join('');

    // Add event listeners
    document.querySelectorAll('.edit-post').forEach(btn => {
        btn.addEventListener('click', () => editPost(btn.dataset.id));
    });
    document.querySelectorAll('.delete-post').forEach(btn => {
        btn.addEventListener('click', () => deletePost(btn.dataset.id));
    });

    // Add post button
    document.getElementById('addPost').onclick = () => openPostModal();
}

function getPosts() {
    const posts = localStorage.getItem('blogPosts');
    return posts ? JSON.parse(posts) : [];
}

function savePosts(posts) {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function openPostModal(postId = null) {
    const posts = getPosts();
    const post = postId ? posts.find(p => p.id === postId) : {
        id: Date.now().toString(),
        title: '',
        excerpt: '',
        content: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
        color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)'
    };
    const isEdit = postId !== null;

    document.getElementById('modalTitle').textContent = isEdit ? 'עריכת פוסט' : 'פוסט חדש';
    document.getElementById('modalBody').innerHTML = `
        <form id="postForm">
            <div class="form-group">
                <label>כותרת</label>
                <input type="text" name="title" value="${post.title}" required>
            </div>
            <div class="form-group">
                <label>קטגוריה</label>
                <input type="text" name="category" value="${post.category}" placeholder="לדוגמה: כתיבת תוכן">
            </div>
            <div class="form-group">
                <label>תקציר</label>
                <textarea name="excerpt" rows="2" placeholder="תקציר קצר לתצוגה ברשימת הפוסטים">${post.excerpt}</textarea>
            </div>
            <div class="form-group">
                <label>תוכן הפוסט</label>
                <textarea name="content" rows="10" required placeholder="השתמשו ב-**טקסט** להדגשה">${post.content}</textarea>
            </div>
            <div class="form-group">
                <label>תאריך</label>
                <input type="date" name="date" value="${post.date}">
            </div>
            <div class="form-group">
                <label>צבע רקע</label>
                <select name="color">
                    <option value="linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)" ${post.color.includes('#E63946') ? 'selected' : ''}>אדום-ורוד</option>
                    <option value="linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)" ${post.color.includes('#FF8FA3') ? 'selected' : ''}>ורוד בהיר</option>
                    <option value="linear-gradient(135deg, #C1121F 0%, #E63946 100%)" ${post.color.includes('#C1121F') ? 'selected' : ''}>אדום כהה</option>
                </select>
            </div>
            <input type="hidden" name="id" value="${post.id}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'פרסם פוסט'}</button>
        </form>
    `;

    openModal();

    document.getElementById('postForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newPost = {
            id: formData.get('id'),
            title: formData.get('title'),
            excerpt: formData.get('excerpt'),
            content: formData.get('content'),
            category: formData.get('category'),
            date: formData.get('date'),
            color: formData.get('color')
        };

        const posts = getPosts();
        const existingIndex = posts.findIndex(p => p.id === newPost.id);

        if (existingIndex >= 0) {
            posts[existingIndex] = newPost;
        } else {
            posts.push(newPost);
        }

        savePosts(posts);
        closeModal();
        loadPosts();
        showNotification('הפוסט נשמר בהצלחה');
    });
}

function editPost(postId) {
    openPostModal(postId);
}

function deletePost(postId) {
    if (confirm('האם למחוק את הפוסט?')) {
        const posts = getPosts();
        const filtered = posts.filter(p => p.id !== postId);
        savePosts(filtered);
        loadPosts();
        showNotification('הפוסט נמחק');
    }
}

// ========================================
// Contact Info Management
// ========================================
function loadContactInfo() {
    const info = getContactInfo();

    document.getElementById('contactTitle').value = info.title || 'בואו נדבר על הפרויקט שלכם';
    document.getElementById('contactText').value = info.text || 'יש לכם רעיון? אשמח לשמוע ולעזור להפוך אותו למציאות.';
    document.getElementById('contactEmail').value = info.email || 'omer@example.com';
    document.getElementById('contactPhone').value = info.phone || '050-0000000';
}

function getContactInfo() {
    const info = localStorage.getItem('contactInfo');
    return info ? JSON.parse(info) : {};
}

function saveContactInfo(data) {
    localStorage.setItem('contactInfo', JSON.stringify(data));
}

// ========================================
// Portfolio Management
// ========================================
function loadPortfolio() {
    const portfolio = getPortfolio();
    const container = document.getElementById('portfolioList');

    if (portfolio.length === 0) {
        container.innerHTML = '<p class="empty-message">אין פרויקטים. לחץ על "הוסף פרויקט" להוספת פרויקט חדש.</p>';
        return;
    }

    container.innerHTML = portfolio.map((project, index) => `
        <div class="admin-card">
            <div class="admin-card-preview" style="background: ${project.color}"></div>
            <div class="admin-card-content">
                <h4>${project.title}</h4>
                <p>${project.description}</p>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-project" data-index="${index}">✏️</button>
                <button class="btn-icon delete-project" data-index="${index}">🗑️</button>
            </div>
        </div>
    `).join('');

    // Add event listeners
    document.querySelectorAll('.edit-project').forEach(btn => {
        btn.addEventListener('click', () => editProject(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-project').forEach(btn => {
        btn.addEventListener('click', () => deleteProject(parseInt(btn.dataset.index)));
    });

    // Add project button
    document.getElementById('addProject').onclick = () => openProjectModal();
}

function getPortfolio() {
    const portfolio = localStorage.getItem('portfolio');
    if (portfolio) return JSON.parse(portfolio);

    // Default portfolio
    const defaultPortfolio = [
        { title: 'פרויקט 1', description: 'אתר תדמית לעסק', color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)' },
        { title: 'פרויקט 2', description: 'כתיבת תוכן שיווקי', color: 'linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)' },
        { title: 'פרויקט 3', description: 'בניית אתר מסחרי', color: 'linear-gradient(135deg, #C1121F 0%, #E63946 100%)' },
        { title: 'פרויקט 4', description: 'מיתוג מלא לחברה', color: 'linear-gradient(135deg, #E63946 0%, #FF8FA3 100%)' }
    ];
    localStorage.setItem('portfolio', JSON.stringify(defaultPortfolio));
    return defaultPortfolio;
}

function savePortfolio(portfolio) {
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
}

function openProjectModal(index = null) {
    const portfolio = getPortfolio();
    const project = index !== null ? portfolio[index] : { title: '', description: '', color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)', link: '' };
    const isEdit = index !== null;

    document.getElementById('modalTitle').textContent = isEdit ? 'עריכת פרויקט' : 'הוספת פרויקט';
    document.getElementById('modalBody').innerHTML = `
        <form id="projectForm">
            <div class="form-group">
                <label>שם הפרויקט</label>
                <input type="text" name="title" value="${project.title}" required>
            </div>
            <div class="form-group">
                <label>תיאור</label>
                <textarea name="description" rows="2" required>${project.description}</textarea>
            </div>
            <div class="form-group">
                <label>קישור (אופציונלי)</label>
                <input type="url" name="link" value="${project.link || ''}" placeholder="https://...">
            </div>
            <div class="form-group">
                <label>צבע רקע</label>
                <select name="color">
                    <option value="linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)">אדום-ורוד</option>
                    <option value="linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)">ורוד בהיר</option>
                    <option value="linear-gradient(135deg, #C1121F 0%, #E63946 100%)">אדום כהה</option>
                    <option value="linear-gradient(135deg, #E63946 0%, #FF8FA3 100%)">אדום-ורוד בהיר</option>
                </select>
            </div>
            <input type="hidden" name="index" value="${index !== null ? index : ''}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'הוסף פרויקט'}</button>
        </form>
    `;

    openModal();

    document.getElementById('projectForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newProject = {
            title: formData.get('title'),
            description: formData.get('description'),
            link: formData.get('link'),
            color: formData.get('color')
        };

        const portfolio = getPortfolio();
        const idx = formData.get('index');

        if (idx !== '') {
            portfolio[parseInt(idx)] = newProject;
        } else {
            portfolio.push(newProject);
        }

        savePortfolio(portfolio);
        closeModal();
        loadPortfolio();
        showNotification('הפרויקט נשמר בהצלחה');
    });
}

function editProject(index) {
    openProjectModal(index);
}

function deleteProject(index) {
    if (confirm('האם למחוק את הפרויקט?')) {
        const portfolio = getPortfolio();
        portfolio.splice(index, 1);
        savePortfolio(portfolio);
        loadPortfolio();
        showNotification('הפרויקט נמחק');
    }
}

// ========================================
// Forms Initialization
// ========================================
function initForms() {
    // Site content form
    document.getElementById('siteForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const content = {
            heroTitle1: formData.get('heroTitle1'),
            heroTitle2: formData.get('heroTitle2'),
            heroText: formData.get('heroText'),
            aboutP1: formData.get('aboutP1'),
            aboutP2: formData.get('aboutP2'),
            aboutP3: formData.get('aboutP3')
        };
        saveSiteContent(content);
        showNotification('תוכן האתר נשמר בהצלחה');
    });

    // Contact info form
    document.getElementById('contactInfoForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const info = {
            title: formData.get('contactTitle'),
            text: formData.get('contactText'),
            email: formData.get('contactEmail'),
            phone: formData.get('contactPhone')
        };
        saveContactInfo(info);
        showNotification('פרטי הקשר נשמרו בהצלחה');
    });
}

// ========================================
// Modal Functions
// ========================================
function initModal() {
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('editModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('editModal')) {
            closeModal();
        }
    });
}

function openModal() {
    document.getElementById('editModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('editModal').classList.remove('active');
    document.body.style.overflow = '';
}

// ========================================
// Notification
// ========================================
function showNotification(message) {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notificationText');
    text.textContent = message;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ========================================
// Helper Functions
// ========================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

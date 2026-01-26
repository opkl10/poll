// ========================================
// Admin Panel JavaScript - Enhanced Version with Firebase
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication
    if (!requireAdmin()) {
        return;
    }

    // Display user info
    displayUserInfo();

    // Initialize Firebase
    if (typeof initFirebase === 'function') {
        initFirebase();
    }

    // Initialize admin panel
    initTabs();
    await loadSettings();
    await loadSiteContent();
    await loadServices();
    await loadPosts();
    await loadContactInfo();
    await loadPortfolio();
    await loadPricing();
    await loadTestimonials();
    initForms();
    initModal();
});

// ========================================
// Logout Handler (Global)
// ========================================
function handleLogout() {
    if (confirm('האם להתנתק?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// ========================================
// User Info Display
// ========================================
function displayUserInfo() {
    const user = getCurrentUser();
    const welcomeEl = document.getElementById('adminWelcome');
    if (welcomeEl && user) {
        welcomeEl.textContent = `שלום, ${user.fullName}`;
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
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            tab.classList.add('active');
            const targetSection = document.getElementById(`${tab.dataset.tab}-section`);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// ========================================
// Settings Management
// ========================================
async function loadSettings() {
    const settings = await getSettings();

    // Logo type
    if (settings.logoType === 'image') {
        document.querySelector('input[name="logoType"][value="image"]').checked = true;
        toggleLogoType();
    }

    document.getElementById('logoText').value = settings.logoText || 'עומר אוקון';

    if (settings.logoImage) {
        const preview = document.getElementById('logoPreview');
        preview.innerHTML = `<img src="${settings.logoImage}" alt="לוגו">`;
    }

    // EmailJS settings
    document.getElementById('emailjsPublicKey').value = settings.emailjsPublicKey || '';
    document.getElementById('emailjsServiceId').value = settings.emailjsServiceId || '';
    document.getElementById('emailjsTemplateId').value = settings.emailjsTemplateId || '';

    // Button settings
    document.getElementById('heroPrimaryBtn').value = settings.heroPrimaryBtn || 'בואו נדבר';
    document.getElementById('heroSecondaryBtn').value = settings.heroSecondaryBtn || 'לתיק העבודות';
    document.getElementById('navContactBtn').value = settings.navContactBtn || 'צור קשר';
    document.getElementById('pricingBtn').value = settings.pricingBtn || 'צור קשר';
    document.getElementById('contactSubmitBtn').value = settings.contactSubmitBtn || 'שליחה';

    // Logo size settings
    document.getElementById('logoTextSize').value = settings.logoTextSize || 24;
    document.getElementById('logoTextSizeValue').textContent = (settings.logoTextSize || 24) + 'px';
    document.getElementById('logoImageScale').value = settings.logoImageScale || 100;
    document.getElementById('logoImageScaleValue').textContent = (settings.logoImageScale || 100) + '%';

    // Color settings
    document.getElementById('primaryColor').value = settings.primaryColor || '#E63946';
    document.getElementById('secondaryColor').value = settings.secondaryColor || '#FF6B7A';
    document.getElementById('darkColor').value = settings.darkColor || '#1A1A2E';
}

// Color selection from palette
function selectColor(inputId, color) {
    document.getElementById(inputId).value = color;
}

// Logo size preview updates
function updateLogoSizePreview() {
    const size = document.getElementById('logoTextSize').value;
    document.getElementById('logoTextSizeValue').textContent = size + 'px';
}

function updateLogoScalePreview() {
    const scale = document.getElementById('logoImageScale').value;
    document.getElementById('logoImageScaleValue').textContent = scale + '%';
}

async function getSettings() {
    if (typeof loadData === 'function') {
        return await loadData('siteSettings', {});
    }
    const settings = localStorage.getItem('siteSettings');
    return settings ? JSON.parse(settings) : {};
}

async function saveSettingsData(data) {
    if (typeof saveData === 'function') {
        await saveData('siteSettings', data);
    } else {
        localStorage.setItem('siteSettings', JSON.stringify(data));
    }
}

function toggleLogoType() {
    const logoType = document.querySelector('input[name="logoType"]:checked').value;
    const textGroup = document.getElementById('logoTextGroup');
    const imageGroup = document.getElementById('logoImageGroup');

    if (logoType === 'text') {
        textGroup.style.display = 'block';
        imageGroup.style.display = 'none';
    } else {
        textGroup.style.display = 'none';
        imageGroup.style.display = 'block';
    }
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 500000) {
        showNotification('התמונה גדולה מדי. מקסימום 500KB');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('logoPreview');
        preview.innerHTML = `<img src="${e.target.result}" alt="לוגו">`;

        // Save temporarily
        const settings = getSettings();
        settings.logoImage = e.target.result;
        saveSettings(settings);
    };
    reader.readAsDataURL(file);
}

// ========================================
// Site Content Management
// ========================================
async function loadSiteContent() {
    const content = await getSiteContent();
    document.getElementById('heroTitle1').value = content.heroTitle1 || 'כתיבת תוכן ובניית אתרים';
    document.getElementById('heroTitle2').value = content.heroTitle2 || 'שמביאים תוצאות';
    document.getElementById('heroText').value = content.heroText || '';
    document.getElementById('aboutP1').value = content.aboutP1 || '';
    document.getElementById('aboutP2').value = content.aboutP2 || '';
    document.getElementById('aboutP3').value = content.aboutP3 || '';
}

async function getSiteContent() {
    if (typeof loadData === 'function') {
        return await loadData('siteContent', {});
    }
    const content = localStorage.getItem('siteContent');
    return content ? JSON.parse(content) : {};
}

async function saveSiteContentData(data) {
    if (typeof saveData === 'function') {
        await saveData('siteContent', data);
    } else {
        localStorage.setItem('siteContent', JSON.stringify(data));
    }
}

// ========================================
// Services Management
// ========================================
async function loadServices() {
    const services = await getServices();
    const container = document.getElementById('servicesList');

    // Always set up the add button click handler
    document.getElementById('addService').onclick = () => openServiceModal();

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

    document.querySelectorAll('.edit-service').forEach(btn => {
        btn.addEventListener('click', () => editService(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-service').forEach(btn => {
        btn.addEventListener('click', () => deleteService(parseInt(btn.dataset.index)));
    });
}

async function getServices() {
    const defaultServices = [
        { icon: '✍️', title: 'כתיבת תוכן', description: 'תוכן שיווקי, מאמרים לבלוג, תוכן לאתרים ורשתות חברתיות.' },
        { icon: '💻', title: 'בניית אתרים', description: 'אתרים מותאמים אישית, מהירים ורספונסיביים.' },
        { icon: '🎨', title: 'עיצוב ומיתוג', description: 'זהות ויזואלית שתגרום לעסק שלכם לבלוט.' },
        { icon: '📈', title: 'אופטימיזציה לחיפוש', description: 'תוכן ואתרים מותאמים למנועי חיפוש.' }
    ];

    if (typeof loadData === 'function') {
        const data = await loadData('services', null);
        if (data) return data;
        await saveData('services', defaultServices);
        return defaultServices;
    }

    const services = localStorage.getItem('services');
    if (services) return JSON.parse(services);
    localStorage.setItem('services', JSON.stringify(defaultServices));
    return defaultServices;
}

async function saveServicesData(services) {
    if (typeof saveData === 'function') {
        await saveData('services', services);
    } else {
        localStorage.setItem('services', JSON.stringify(services));
    }
}

async function openServiceModal(index = null) {
    const services = await getServices();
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

    document.getElementById('serviceForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newService = {
            icon: formData.get('icon'),
            title: formData.get('title'),
            description: formData.get('description')
        };

        const services = await getServices();
        const idx = formData.get('index');

        if (idx !== '') {
            services[parseInt(idx)] = newService;
        } else {
            services.push(newService);
        }

        await saveServices(services);
        closeModal();
        await loadServices();
        showNotification('השירות נשמר בהצלחה');
    });
}

function editService(index) {
    openServiceModal(index);
}

async function deleteService(index) {
    if (confirm('האם למחוק את השירות?')) {
        const services = await getServices();
        services.splice(index, 1);
        await saveServices(services);
        await loadServices();
        showNotification('השירות נמחק');
    }
}

// ========================================
// Blog Posts Management - Enhanced
// ========================================
async function loadPosts() {
    const posts = await getPosts();
    const container = document.getElementById('postsList');

    // Always set up the add button click handler
    document.getElementById('addPost').onclick = () => openPostModal();

    if (posts.length === 0) {
        container.innerHTML = '<p class="empty-message">אין פוסטים. לחץ על "פוסט חדש" להוספת פוסט.</p>';
        return;
    }

    container.innerHTML = posts.map((post, index) => `
        <div class="admin-card">
            ${post.image ? `<div class="admin-card-preview"><img src="${post.image}" alt="${post.title}"></div>` :
            `<div class="admin-card-preview" style="background: ${post.color || 'var(--gradient)'}"></div>`}
            <div class="admin-card-content">
                <span class="admin-card-badge">${post.category || 'כללי'}</span>
                <h4>${post.title}</h4>
                ${post.subtitle ? `<p class="subtitle">${post.subtitle}</p>` : ''}
                <p class="admin-card-date">${formatDate(post.date)}</p>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-post" data-id="${post.id}">✏️</button>
                <button class="btn-icon delete-post" data-id="${post.id}">🗑️</button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.edit-post').forEach(btn => {
        btn.addEventListener('click', () => editPost(btn.dataset.id));
    });
    document.querySelectorAll('.delete-post').forEach(btn => {
        btn.addEventListener('click', () => deletePost(btn.dataset.id));
    });
}

async function getPosts() {
    if (typeof loadData === 'function') {
        return await loadData('blogPosts', []);
    }
    const posts = localStorage.getItem('blogPosts');
    return posts ? JSON.parse(posts) : [];
}

async function savePostsData(posts) {
    if (typeof saveData === 'function') {
        await saveData('blogPosts', posts);
    } else {
        localStorage.setItem('blogPosts', JSON.stringify(posts));
    }
}

async function openPostModal(postId = null) {
    const posts = await getPosts();
    const post = postId ? posts.find(p => p.id === postId) : {
        id: Date.now().toString(),
        title: '',
        subtitle: '',
        excerpt: '',
        content: '',
        category: '',
        date: new Date().toISOString().split('T')[0],
        color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)',
        image: ''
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
                <label>כותרת משנה (אופציונלי)</label>
                <input type="text" name="subtitle" value="${post.subtitle || ''}" placeholder="תיאור קצר מתחת לכותרת">
            </div>
            <div class="form-group">
                <label>קטגוריה</label>
                <input type="text" name="category" value="${post.category}" placeholder="לדוגמה: כתיבת תוכן">
            </div>
            <div class="form-group">
                <label>תקציר (מוצג ברשימה)</label>
                <textarea name="excerpt" rows="2" placeholder="תקציר קצר לתצוגה ברשימת הפוסטים">${post.excerpt || ''}</textarea>
            </div>
            <div class="form-group">
                <label>תמונה ראשית</label>
                <div class="image-upload-container">
                    <div class="image-preview" id="postImagePreview">
                        ${post.image ? `<img src="${post.image}" alt="תמונה">` : '<span>אין תמונה</span>'}
                    </div>
                    <input type="file" id="postImageFile" accept="image/*" onchange="handlePostImageUpload(event)" style="display: none;">
                    <input type="hidden" name="image" id="postImageData" value="${post.image || ''}">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('postImageFile').click()">העלה תמונה</button>
                    ${post.image ? '<button type="button" class="btn btn-secondary" onclick="clearPostImage()">הסר תמונה</button>' : ''}
                </div>
            </div>
            <div class="form-group">
                <label>תוכן הפוסט</label>
                <div class="editor-toolbar">
                    <button type="button" onclick="formatText('bold')" title="מודגש"><b>B</b></button>
                    <button type="button" onclick="formatText('italic')" title="נטוי"><i>I</i></button>
                    <button type="button" onclick="formatText('heading')" title="כותרת">H</button>
                    <button type="button" onclick="formatText('list')" title="רשימה">•</button>
                    <button type="button" onclick="formatText('link')" title="קישור">🔗</button>
                </div>
                <textarea name="content" id="postContent" rows="12" required placeholder="השתמשו ב-**טקסט** להדגשה, *טקסט* לנטוי">${post.content}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>תאריך</label>
                    <input type="date" name="date" value="${post.date}">
                </div>
                <div class="form-group">
                    <label>צבע רקע (אם אין תמונה)</label>
                    <select name="color">
                        <option value="linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)" ${post.color.includes('#E63946') && post.color.includes('#FF6B7A') ? 'selected' : ''}>אדום-ורוד</option>
                        <option value="linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)" ${post.color.includes('#FF8FA3') ? 'selected' : ''}>ורוד בהיר</option>
                        <option value="linear-gradient(135deg, #C1121F 0%, #E63946 100%)" ${post.color.includes('#C1121F') ? 'selected' : ''}>אדום כהה</option>
                    </select>
                </div>
            </div>
            <input type="hidden" name="id" value="${post.id}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'פרסם פוסט'}</button>
        </form>
    `;

    openModal();

    document.getElementById('postForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newPost = {
            id: formData.get('id'),
            title: formData.get('title'),
            subtitle: formData.get('subtitle'),
            excerpt: formData.get('excerpt'),
            content: formData.get('content'),
            category: formData.get('category'),
            date: formData.get('date'),
            color: formData.get('color'),
            image: formData.get('image')
        };

        const posts = await getPosts();
        const existingIndex = posts.findIndex(p => p.id === newPost.id);

        if (existingIndex >= 0) {
            posts[existingIndex] = newPost;
        } else {
            posts.push(newPost);
        }

        await savePosts(posts);
        closeModal();
        await loadPosts();
        showNotification('הפוסט נשמר בהצלחה');
    });
}

function handlePostImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 1000000) {
        showNotification('התמונה גדולה מדי. מקסימום 1MB');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('postImagePreview');
        preview.innerHTML = `<img src="${e.target.result}" alt="תמונה">`;
        document.getElementById('postImageData').value = e.target.result;
    };
    reader.readAsDataURL(file);
}

function clearPostImage() {
    document.getElementById('postImagePreview').innerHTML = '<span>אין תמונה</span>';
    document.getElementById('postImageData').value = '';
}

function formatText(type) {
    const textarea = document.getElementById('postContent');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    let formattedText = '';

    switch(type) {
        case 'bold':
            formattedText = `**${selectedText}**`;
            break;
        case 'italic':
            formattedText = `*${selectedText}*`;
            break;
        case 'heading':
            formattedText = `\n### ${selectedText}\n`;
            break;
        case 'list':
            formattedText = `\n- ${selectedText}`;
            break;
        case 'link':
            const url = prompt('הזן כתובת URL:');
            if (url) {
                formattedText = `[${selectedText || 'קישור'}](${url})`;
            } else {
                return;
            }
            break;
    }

    textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    textarea.focus();
}

function editPost(postId) {
    openPostModal(postId);
}

async function deletePost(postId) {
    if (confirm('האם למחוק את הפוסט?')) {
        const posts = await getPosts();
        const filtered = posts.filter(p => p.id !== postId);
        await savePosts(filtered);
        await loadPosts();
        showNotification('הפוסט נמחק');
    }
}

// ========================================
// Contact Info Management
// ========================================
async function loadContactInfo() {
    const info = await getContactInfo();
    document.getElementById('contactTitle').value = info.title || 'בואו נדבר על הפרויקט שלכם';
    document.getElementById('contactText').value = info.text || 'יש לכם רעיון? אשמח לשמוע ולעזור להפוך אותו למציאות.';
    document.getElementById('contactEmail').value = info.email || 'omer@example.com';
    document.getElementById('contactPhone').value = info.phone || '050-0000000';
}

async function getContactInfo() {
    if (typeof loadData === 'function') {
        return await loadData('contactInfo', {});
    }
    const info = localStorage.getItem('contactInfo');
    return info ? JSON.parse(info) : {};
}

async function saveContactInfoData(data) {
    if (typeof saveData === 'function') {
        await saveData('contactInfo', data);
    } else {
        localStorage.setItem('contactInfo', JSON.stringify(data));
    }
}

// ========================================
// Portfolio Management - Enhanced with Images
// ========================================
async function loadPortfolio() {
    const portfolio = await getPortfolio();
    const container = document.getElementById('portfolioList');

    // Always set up the add button click handler
    document.getElementById('addProject').onclick = () => openProjectModal();

    if (portfolio.length === 0) {
        container.innerHTML = '<p class="empty-message">אין פרויקטים. לחץ על "הוסף פרויקט" להוספת פרויקט חדש.</p>';
        return;
    }

    container.innerHTML = portfolio.map((project, index) => `
        <div class="admin-card">
            ${project.image ?
                `<div class="admin-card-preview"><img src="${project.image}" alt="${project.title}"></div>` :
                `<div class="admin-card-preview" style="background: ${project.color}"></div>`
            }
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

    document.querySelectorAll('.edit-project').forEach(btn => {
        btn.addEventListener('click', () => editProject(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-project').forEach(btn => {
        btn.addEventListener('click', () => deleteProject(parseInt(btn.dataset.index)));
    });
}

async function getPortfolio() {
    const defaultPortfolio = [
        { title: 'פרויקט 1', description: 'אתר תדמית לעסק', color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)', image: '' },
        { title: 'פרויקט 2', description: 'כתיבת תוכן שיווקי', color: 'linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)', image: '' },
        { title: 'פרויקט 3', description: 'בניית אתר מסחרי', color: 'linear-gradient(135deg, #C1121F 0%, #E63946 100%)', image: '' },
        { title: 'פרויקט 4', description: 'מיתוג מלא לחברה', color: 'linear-gradient(135deg, #E63946 0%, #FF8FA3 100%)', image: '' }
    ];

    if (typeof loadData === 'function') {
        const data = await loadData('portfolio', null);
        if (data) return data;
        await saveData('portfolio', defaultPortfolio);
        return defaultPortfolio;
    }

    const portfolio = localStorage.getItem('portfolio');
    if (portfolio) return JSON.parse(portfolio);
    localStorage.setItem('portfolio', JSON.stringify(defaultPortfolio));
    return defaultPortfolio;
}

async function savePortfolioData(portfolio) {
    if (typeof saveData === 'function') {
        await saveData('portfolio', portfolio);
    } else {
        localStorage.setItem('portfolio', JSON.stringify(portfolio));
    }
}

async function openProjectModal(index = null) {
    const portfolio = await getPortfolio();
    const project = index !== null ? portfolio[index] : { title: '', description: '', color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)', link: '', image: '' };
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
                <label>תמונה</label>
                <div class="image-upload-container">
                    <div class="image-preview" id="projectImagePreview">
                        ${project.image ? `<img src="${project.image}" alt="תמונה">` : '<span>אין תמונה</span>'}
                    </div>
                    <input type="file" id="projectImageFile" accept="image/*" onchange="handleProjectImageUpload(event)" style="display: none;">
                    <input type="hidden" name="image" id="projectImageData" value="${project.image || ''}">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('projectImageFile').click()">העלה תמונה</button>
                    ${project.image ? '<button type="button" class="btn btn-secondary" onclick="clearProjectImage()">הסר תמונה</button>' : ''}
                </div>
            </div>
            <div class="form-group">
                <label>קישור (אופציונלי)</label>
                <input type="url" name="link" value="${project.link || ''}" placeholder="https://...">
            </div>
            <div class="form-group">
                <label>צבע רקע (אם אין תמונה)</label>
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

    document.getElementById('projectForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newProject = {
            title: formData.get('title'),
            description: formData.get('description'),
            link: formData.get('link'),
            color: formData.get('color'),
            image: formData.get('image')
        };

        const portfolio = await getPortfolio();
        const idx = formData.get('index');

        if (idx !== '') {
            portfolio[parseInt(idx)] = newProject;
        } else {
            portfolio.push(newProject);
        }

        await savePortfolio(portfolio);
        closeModal();
        await loadPortfolio();
        showNotification('הפרויקט נשמר בהצלחה');
    });
}

function handleProjectImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 1000000) {
        showNotification('התמונה גדולה מדי. מקסימום 1MB');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('projectImagePreview');
        preview.innerHTML = `<img src="${e.target.result}" alt="תמונה">`;
        document.getElementById('projectImageData').value = e.target.result;
    };
    reader.readAsDataURL(file);
}

function clearProjectImage() {
    document.getElementById('projectImagePreview').innerHTML = '<span>אין תמונה</span>';
    document.getElementById('projectImageData').value = '';
}

function editProject(index) {
    openProjectModal(index);
}

async function deleteProject(index) {
    if (confirm('האם למחוק את הפרויקט?')) {
        const portfolio = await getPortfolio();
        portfolio.splice(index, 1);
        await savePortfolio(portfolio);
        await loadPortfolio();
        showNotification('הפרויקט נמחק');
    }
}

// ========================================
// Pricing Management
// ========================================
async function loadPricing() {
    const pricing = await getPricing();
    const container = document.getElementById('pricingList');

    if (!container) return;

    // Always set up the add button click handler
    const addBtn = document.getElementById('addPricing');
    if (addBtn) addBtn.onclick = () => openPricingModal();

    if (pricing.length === 0) {
        container.innerHTML = '<p class="empty-message">אין חבילות. לחץ על "הוסף חבילה" להוספת חבילה חדשה.</p>';
        return;
    }

    container.innerHTML = pricing.map((item, index) => `
        <div class="admin-card ${item.featured ? 'featured' : ''}">
            ${item.featured ? '<span class="admin-badge">מומלץ</span>' : ''}
            <div class="admin-card-content">
                <h4>${item.title}</h4>
                <div class="admin-price">${item.price}</div>
                <ul class="admin-features-list">
                    ${item.features.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-pricing" data-index="${index}">✏️</button>
                <button class="btn-icon delete-pricing" data-index="${index}">🗑️</button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.edit-pricing').forEach(btn => {
        btn.addEventListener('click', () => editPricing(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-pricing').forEach(btn => {
        btn.addEventListener('click', () => deletePricing(parseInt(btn.dataset.index)));
    });
}

async function getPricing() {
    const defaultPricing = [
        {
            title: 'חבילה בסיסית',
            price: '₪1,500',
            features: ['אתר One Page', 'עיצוב רספונסיבי', 'טופס יצירת קשר', 'אופטימיזציה בסיסית'],
            featured: false
        },
        {
            title: 'חבילה עסקית',
            price: '₪3,500',
            features: ['אתר עד 5 עמודים', 'עיצוב מותאם אישית', 'בלוג מובנה', 'SEO מתקדם', 'חיבור לרשתות חברתיות'],
            featured: true
        },
        {
            title: 'חבילה פרימיום',
            price: '₪6,000',
            features: ['אתר ללא הגבלת עמודים', 'מערכת ניהול תוכן', 'חנות אונליין', 'תמיכה ל-3 חודשים', 'אנליטיקס מתקדם'],
            featured: false
        }
    ];

    if (typeof loadData === 'function') {
        const data = await loadData('pricing', null);
        if (data) return data;
        await saveData('pricing', defaultPricing);
        return defaultPricing;
    }

    const pricing = localStorage.getItem('pricing');
    if (pricing) return JSON.parse(pricing);
    localStorage.setItem('pricing', JSON.stringify(defaultPricing));
    return defaultPricing;
}

async function savePricingData(pricing) {
    if (typeof saveData === 'function') {
        await saveData('pricing', pricing);
    } else {
        localStorage.setItem('pricing', JSON.stringify(pricing));
    }
}

async function openPricingModal(index = null) {
    const pricing = await getPricing();
    const item = index !== null ? pricing[index] : { title: '', price: '', features: [], featured: false };
    const isEdit = index !== null;

    document.getElementById('modalTitle').textContent = isEdit ? 'עריכת חבילה' : 'הוספת חבילה';
    document.getElementById('modalBody').innerHTML = `
        <form id="pricingForm">
            <div class="form-group">
                <label>שם החבילה</label>
                <input type="text" name="title" value="${item.title}" required placeholder="לדוגמה: חבילה בסיסית">
            </div>
            <div class="form-group">
                <label>מחיר</label>
                <input type="text" name="price" value="${item.price}" required placeholder="לדוגמה: ₪1,500">
            </div>
            <div class="form-group">
                <label>תכונות (כל תכונה בשורה חדשה)</label>
                <textarea name="features" rows="5" required placeholder="אתר One Page&#10;עיצוב רספונסיבי&#10;טופס יצירת קשר">${item.features.join('\n')}</textarea>
            </div>
            <div class="form-group">
                <label class="checkbox-label">
                    <input type="checkbox" name="featured" ${item.featured ? 'checked' : ''}>
                    <span>חבילה מומלצת (מודגשת)</span>
                </label>
            </div>
            <input type="hidden" name="index" value="${index !== null ? index : ''}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'הוסף חבילה'}</button>
        </form>
    `;

    openModal();

    document.getElementById('pricingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const featuresText = formData.get('features');
        const newItem = {
            title: formData.get('title'),
            price: formData.get('price'),
            features: featuresText.split('\n').map(f => f.trim()).filter(f => f),
            featured: formData.get('featured') === 'on'
        };

        const pricing = await getPricing();
        const idx = formData.get('index');

        if (idx !== '') {
            pricing[parseInt(idx)] = newItem;
        } else {
            pricing.push(newItem);
        }

        await savePricing(pricing);
        closeModal();
        await loadPricing();
        showNotification('החבילה נשמרה בהצלחה');
    });
}

function editPricing(index) {
    openPricingModal(index);
}

async function deletePricing(index) {
    if (confirm('האם למחוק את החבילה?')) {
        const pricing = await getPricing();
        pricing.splice(index, 1);
        await savePricing(pricing);
        await loadPricing();
        showNotification('החבילה נמחקה');
    }
}

// ========================================
// Testimonials Management
// ========================================
async function loadTestimonials() {
    const testimonials = await getTestimonials();
    const container = document.getElementById('testimonialsList');

    if (!container) return;

    // Always set up the add button click handler
    const addBtn = document.getElementById('addTestimonial');
    if (addBtn) addBtn.onclick = () => openTestimonialModal();

    if (testimonials.length === 0) {
        container.innerHTML = '<p class="empty-message">אין עדויות. לחץ על "הוסף עדות" להוספת עדות חדשה.</p>';
        return;
    }

    container.innerHTML = testimonials.map((item, index) => `
        <div class="admin-card testimonial-admin-card">
            <div class="admin-card-content">
                <div class="testimonial-admin-rating">${'⭐'.repeat(item.rating)}</div>
                <p class="testimonial-admin-text">"${item.content}"</p>
                <div class="testimonial-admin-author">
                    <strong>${item.name}</strong>
                    <span>${item.role}</span>
                </div>
            </div>
            <div class="admin-card-actions">
                <button class="btn-icon edit-testimonial" data-index="${index}">✏️</button>
                <button class="btn-icon delete-testimonial" data-index="${index}">🗑️</button>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.edit-testimonial').forEach(btn => {
        btn.addEventListener('click', () => editTestimonial(parseInt(btn.dataset.index)));
    });
    document.querySelectorAll('.delete-testimonial').forEach(btn => {
        btn.addEventListener('click', () => deleteTestimonial(parseInt(btn.dataset.index)));
    });
}

async function getTestimonials() {
    const defaultTestimonials = [
        {
            name: 'ישראל ישראלי',
            role: 'בעל עסק',
            content: 'עומר בנה לי אתר מדהים שהכפיל את הפניות לעסק שלי. מקצועי, זמין ומבין בדיוק מה צריך.',
            rating: 5
        },
        {
            name: 'שרה כהן',
            role: 'יועצת עסקית',
            content: 'התוכן שעומר כתב לאתר שלי היה בדיוק מה שחיפשתי - מקצועי, ממוקד ומדבר ישירות ללקוחות.',
            rating: 5
        },
        {
            name: 'דני לוי',
            role: 'מנכ"ל סטארטאפ',
            content: 'שירות מעולה מהתחלה ועד הסוף. עומר היה קשוב לכל הבקשות שלי והתוצאה הייתה מעל ומעבר.',
            rating: 5
        }
    ];

    if (typeof loadData === 'function') {
        const data = await loadData('testimonials', null);
        if (data) return data;
        await saveData('testimonials', defaultTestimonials);
        return defaultTestimonials;
    }

    const testimonials = localStorage.getItem('testimonials');
    if (testimonials) return JSON.parse(testimonials);
    localStorage.setItem('testimonials', JSON.stringify(defaultTestimonials));
    return defaultTestimonials;
}

async function saveTestimonialsData(testimonials) {
    if (typeof saveData === 'function') {
        await saveData('testimonials', testimonials);
    } else {
        localStorage.setItem('testimonials', JSON.stringify(testimonials));
    }
}

async function openTestimonialModal(index = null) {
    const testimonials = await getTestimonials();
    const item = index !== null ? testimonials[index] : { name: '', role: '', content: '', rating: 5 };
    const isEdit = index !== null;

    document.getElementById('modalTitle').textContent = isEdit ? 'עריכת עדות' : 'הוספת עדות';
    document.getElementById('modalBody').innerHTML = `
        <form id="testimonialForm">
            <div class="form-group">
                <label>שם הלקוח</label>
                <input type="text" name="name" value="${item.name}" required placeholder="לדוגמה: ישראל ישראלי">
            </div>
            <div class="form-group">
                <label>תפקיד / עיסוק</label>
                <input type="text" name="role" value="${item.role}" required placeholder="לדוגמה: בעל עסק">
            </div>
            <div class="form-group">
                <label>תוכן העדות</label>
                <textarea name="content" rows="4" required placeholder="מה הלקוח אמר על העבודה שלך...">${item.content}</textarea>
            </div>
            <div class="form-group">
                <label>דירוג (1-5 כוכבים)</label>
                <select name="rating">
                    <option value="5" ${item.rating === 5 ? 'selected' : ''}>⭐⭐⭐⭐⭐ (5)</option>
                    <option value="4" ${item.rating === 4 ? 'selected' : ''}>⭐⭐⭐⭐ (4)</option>
                    <option value="3" ${item.rating === 3 ? 'selected' : ''}>⭐⭐⭐ (3)</option>
                    <option value="2" ${item.rating === 2 ? 'selected' : ''}>⭐⭐ (2)</option>
                    <option value="1" ${item.rating === 1 ? 'selected' : ''}>⭐ (1)</option>
                </select>
            </div>
            <input type="hidden" name="index" value="${index !== null ? index : ''}">
            <button type="submit" class="btn btn-primary btn-full">${isEdit ? 'שמור שינויים' : 'הוסף עדות'}</button>
        </form>
    `;

    openModal();

    document.getElementById('testimonialForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newItem = {
            name: formData.get('name'),
            role: formData.get('role'),
            content: formData.get('content'),
            rating: parseInt(formData.get('rating'))
        };

        const testimonials = await getTestimonials();
        const idx = formData.get('index');

        if (idx !== '') {
            testimonials[parseInt(idx)] = newItem;
        } else {
            testimonials.push(newItem);
        }

        await saveTestimonials(testimonials);
        closeModal();
        await loadTestimonials();
        showNotification('העדות נשמרה בהצלחה');
    });
}

function editTestimonial(index) {
    openTestimonialModal(index);
}

async function deleteTestimonial(index) {
    if (confirm('האם למחוק את העדות?')) {
        const testimonials = await getTestimonials();
        testimonials.splice(index, 1);
        await saveTestimonials(testimonials);
        await loadTestimonials();
        showNotification('העדות נמחקה');
    }
}

// ========================================
// Forms Initialization
// ========================================
function initForms() {
    // Settings form
    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const settings = await getSettings();

        settings.logoType = formData.get('logoType');
        settings.logoText = formData.get('logoText');
        settings.emailjsPublicKey = formData.get('emailjsPublicKey');
        settings.emailjsServiceId = formData.get('emailjsServiceId');
        settings.emailjsTemplateId = formData.get('emailjsTemplateId');

        // Button settings
        settings.heroPrimaryBtn = formData.get('heroPrimaryBtn');
        settings.heroSecondaryBtn = formData.get('heroSecondaryBtn');
        settings.navContactBtn = formData.get('navContactBtn');
        settings.pricingBtn = formData.get('pricingBtn');
        settings.contactSubmitBtn = formData.get('contactSubmitBtn');

        // Logo size settings
        settings.logoTextSize = formData.get('logoTextSize');
        settings.logoImageScale = formData.get('logoImageScale');

        // Color settings
        settings.primaryColor = formData.get('primaryColor');
        settings.secondaryColor = formData.get('secondaryColor');
        settings.darkColor = formData.get('darkColor');

        await saveSettings(settings);
        showNotification('ההגדרות נשמרו בהצלחה');
    });

    // Site content form
    document.getElementById('siteForm').addEventListener('submit', async (e) => {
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
        await saveSiteContent(content);
        showNotification('תוכן האתר נשמר בהצלחה');
    });

    // Contact info form
    document.getElementById('contactInfoForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const info = {
            title: formData.get('contactTitle'),
            text: formData.get('contactText'),
            email: formData.get('contactEmail'),
            phone: formData.get('contactPhone')
        };
        await saveContactInfo(info);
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

// ========================================
// Wrapper Functions for Firebase compatibility
// ========================================
function saveSettings(data) { saveSettingsData(data); }
function saveSiteContent(data) { saveSiteContentData(data); }
function saveServices(data) { saveServicesData(data); }
function savePosts(data) { savePostsData(data); }
function saveContactInfo(data) { saveContactInfoData(data); }
function savePortfolio(data) { savePortfolioData(data); }
function savePricing(data) { savePricingData(data); }
function saveTestimonials(data) { saveTestimonialsData(data); }

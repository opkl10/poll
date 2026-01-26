// ========================================
// Blog JavaScript - Enhanced Version with Firebase
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Firebase if available
    if (typeof initFirebase === 'function') {
        initFirebase();
    }

    await loadBlogPosts();
    initBlogNavigation();
});

// ========================================
// Load Blog Posts
// ========================================
async function loadBlogPosts() {
    const posts = await getPostsFromStorage();
    const blogGrid = document.getElementById('blogGrid');
    const noPosts = document.getElementById('noPosts');

    if (!blogGrid) return;

    if (posts.length === 0) {
        blogGrid.style.display = 'none';
        noPosts.style.display = 'block';
        return;
    }

    blogGrid.style.display = 'grid';
    noPosts.style.display = 'none';

    // Sort posts by date (newest first)
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));

    blogGrid.innerHTML = posts.map(post => `
        <article class="blog-card" data-id="${post.id}">
            <div class="blog-card-image" style="${post.image ? '' : 'background: ' + (post.color || 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)')}">
                ${post.image ? `<img src="${post.image}" alt="${post.title}">` : ''}
                <span class="blog-card-category">${post.category || 'כללי'}</span>
            </div>
            <div class="blog-card-content">
                <h3>${post.title}</h3>
                ${post.subtitle ? `<p class="blog-card-subtitle">${post.subtitle}</p>` : ''}
                <p>${post.excerpt || stripHtml(post.content).substring(0, 120)}...</p>
                <div class="blog-card-meta">
                    <span class="blog-card-date">${formatDate(post.date)}</span>
                    <a href="#" class="read-more" data-id="${post.id}">קרא עוד ←</a>
                </div>
            </div>
        </article>
    `).join('');

    // Add click handlers for read more
    document.querySelectorAll('.read-more').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const postId = link.dataset.id;
            showSinglePost(postId);
        });
    });

    // Also make the whole card clickable
    document.querySelectorAll('.blog-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('read-more')) {
                const postId = card.dataset.id;
                showSinglePost(postId);
            }
        });
    });
}

// ========================================
// Show Single Post
// ========================================
async function showSinglePost(postId) {
    const posts = await getPostsFromStorage();
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    const blogSection = document.querySelector('.blog-section');
    const singlePost = document.getElementById('singlePost');
    const postContent = document.getElementById('postContent');

    blogSection.style.display = 'none';
    singlePost.style.display = 'block';

    postContent.innerHTML = `
        <div class="post-header">
            <span class="post-category">${post.category || 'כללי'}</span>
            <h1>${post.title}</h1>
            ${post.subtitle ? `<p class="post-subtitle">${post.subtitle}</p>` : ''}
            <div class="post-meta">
                <span class="post-date">${formatDate(post.date)}</span>
                <span class="post-author">מאת: עומר אוקון</span>
            </div>
        </div>
        ${post.image ? `
            <div class="post-featured-image">
                <img src="${post.image}" alt="${post.title}">
            </div>
        ` : ''}
        <div class="post-body">
            ${formatPostContent(post.content)}
        </div>
    `;

    window.scrollTo(0, 0);
}

// ========================================
// Blog Navigation
// ========================================
function initBlogNavigation() {
    const backButton = document.getElementById('backToBlog');
    if (backButton) {
        backButton.addEventListener('click', (e) => {
            e.preventDefault();
            const blogSection = document.querySelector('.blog-section');
            const singlePost = document.getElementById('singlePost');

            singlePost.style.display = 'none';
            blogSection.style.display = 'block';
            window.scrollTo(0, 0);
        });
    }
}

// ========================================
// Helper Functions
// ========================================
async function getPostsFromStorage() {
    let posts;
    if (typeof loadData === 'function') {
        posts = await loadData('blogPosts', null);
    } else {
        const localPosts = localStorage.getItem('blogPosts');
        posts = localPosts ? JSON.parse(localPosts) : null;
    }

    if (posts && posts.length > 0) {
        return posts;
    }
    // Return default posts if none exist
    return await getDefaultPosts();
}

async function getDefaultPosts() {
    const defaultPosts = [
        {
            id: '1',
            title: '5 טיפים לכתיבת תוכן שממיר',
            subtitle: 'איך להפוך מילים לכסף',
            excerpt: 'איך לכתוב תוכן שלא רק מושך קוראים, אלא גם מניע אותם לפעולה',
            content: `כתיבת תוכן טוב היא אמנות, אבל כתיבת תוכן שממיר היא מדע. הנה 5 טיפים שיעזרו לכם לשפר את התוכן שלכם:

1. **הכירו את הקהל שלכם** - לפני שאתם מתחילים לכתוב, תבינו למי אתם כותבים. מה הכאבים שלהם? מה הם מחפשים?

2. **כתבו כותרות שמושכות** - הכותרת היא הדבר הראשון שהקוראים רואים. היא צריכה לעורר סקרנות ולהבטיח ערך.

3. **השתמשו בשפה פשוטה** - אל תנסו להרשים עם מילים מסובכות. כתבו בשפה ברורה ונגישה.

4. **הוסיפו קריאה לפעולה** - בסוף כל תוכן, הגידו לקוראים מה הצעד הבא שלהם.

5. **ערכו ושפרו** - אף פעם אל תפרסמו טיוטה ראשונה. תמיד עברו על התוכן ושפרו אותו.`,
            category: 'כתיבת תוכן',
            date: '2025-01-20',
            color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)',
            image: ''
        },
        {
            id: '2',
            title: 'למה כל עסק צריך אתר בשנת 2025',
            subtitle: 'הנכס הדיגיטלי החשוב ביותר שלכם',
            excerpt: 'גם בעידן הרשתות החברתיות, אתר הוא עדיין הנכס הדיגיטלי החשוב ביותר שלכם',
            content: `רבים שואלים: "למה אני צריך אתר? יש לי עמוד פייסבוק". התשובה פשוטה: האתר הוא הבית הדיגיטלי שלכם, והוא שלכם לחלוטין.

**יתרונות של אתר משלכם:**

- **שליטה מלאה** - אתם קובעים איך הוא נראה, מה יש בו, ואיך הוא עובד
- **מקצועיות** - אתר מקצועי בונה אמון עם לקוחות פוטנציאליים
- **SEO** - אנשים מחפשים בגוגל, לא בפייסבוק. אתר טוב יביא לכם לקוחות
- **המרות** - אתר מעוצב נכון ממיר מבקרים ללקוחות משלמים

**מה צריך להיות באתר?**

1. עמוד בית ברור עם הצעת הערך שלכם
2. עמוד אודות שמספר את הסיפור שלכם
3. עמוד שירותים מפורט
4. דרכי יצירת קשר נגישות
5. בלוג עם תוכן מועיל`,
            category: 'בניית אתרים',
            date: '2025-01-15',
            color: 'linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)',
            image: ''
        }
    ];

    // Save default posts
    if (typeof saveData === 'function') {
        await saveData('blogPosts', defaultPosts);
    } else {
        localStorage.setItem('blogPosts', JSON.stringify(defaultPosts));
    }
    return defaultPosts;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function stripHtml(text) {
    return text.replace(/<[^>]*>/g, '').replace(/\*\*/g, '');
}

function formatPostContent(content) {
    // Convert markdown-like syntax to HTML
    let html = content
        .split('\n\n')
        .map(paragraph => {
            // Skip empty paragraphs
            if (!paragraph.trim()) return '';

            // Headers (### or **)
            if (paragraph.startsWith('### ')) {
                return `<h3>${paragraph.slice(4)}</h3>`;
            }
            if (paragraph.startsWith('**') && paragraph.endsWith('**') && !paragraph.includes('\n')) {
                return `<h3>${paragraph.slice(2, -2)}</h3>`;
            }

            // Unordered lists
            if (paragraph.includes('\n- ') || paragraph.startsWith('- ')) {
                const items = paragraph.split('\n').filter(item => item.trim().startsWith('- '));
                const listItems = items.map(item => {
                    let text = item.slice(2).trim();
                    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    return `<li>${text}</li>`;
                }).join('');
                return `<ul>${listItems}</ul>`;
            }

            // Ordered lists
            if (paragraph.includes('\n1. ') || /^\d+\. /.test(paragraph)) {
                const items = paragraph.split('\n').filter(item => /^\d+\. /.test(item.trim()));
                const listItems = items.map(item => {
                    let text = item.replace(/^\d+\. /, '').trim();
                    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    return `<li>${text}</li>`;
                }).join('');
                return `<ol>${listItems}</ol>`;
            }

            // Regular paragraph with formatting
            let text = paragraph;
            text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
            text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
            return `<p>${text}</p>`;
        })
        .filter(p => p)
        .join('');

    return html;
}

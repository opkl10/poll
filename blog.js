// ========================================
// Blog JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    loadBlogPosts();
    initBlogNavigation();
});

// ========================================
// Load Blog Posts
// ========================================
function loadBlogPosts() {
    const posts = getPostsFromStorage();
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
            <div class="blog-card-image" style="background: ${post.color || 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)'}">
                <span class="blog-card-category">${post.category || 'כללי'}</span>
            </div>
            <div class="blog-card-content">
                <h3>${post.title}</h3>
                <p>${post.excerpt || post.content.substring(0, 150)}...</p>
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
}

// ========================================
// Show Single Post
// ========================================
function showSinglePost(postId) {
    const posts = getPostsFromStorage();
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
            <div class="post-meta">
                <span class="post-date">${formatDate(post.date)}</span>
                <span class="post-author">מאת: עומר אוקון</span>
            </div>
        </div>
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
function getPostsFromStorage() {
    const posts = localStorage.getItem('blogPosts');
    if (posts) {
        return JSON.parse(posts);
    }
    // Return default posts if none exist
    return getDefaultPosts();
}

function getDefaultPosts() {
    const defaultPosts = [
        {
            id: '1',
            title: '5 טיפים לכתיבת תוכן שממיר',
            excerpt: 'איך לכתוב תוכן שלא רק מושך קוראים, אלא גם מניע אותם לפעולה',
            content: `כתיבת תוכן טוב היא אמנות, אבל כתיבת תוכן שממיר היא מדע. הנה 5 טיפים שיעזרו לכם לשפר את התוכן שלכם:

1. **הכירו את הקהל שלכם** - לפני שאתם מתחילים לכתוב, תבינו למי אתם כותבים. מה הכאבים שלהם? מה הם מחפשים?

2. **כתבו כותרות שמושכות** - הכותרת היא הדבר הראשון שהקוראים רואים. היא צריכה לעורר סקרנות ולהבטיח ערך.

3. **השתמשו בשפה פשוטה** - אל תנסו להרשים עם מילים מסובכות. כתבו בשפה ברורה ונגישה.

4. **הוסיפו קריאה לפעולה** - בסוף כל תוכן, הגידו לקוראים מה הצעד הבא שלהם.

5. **ערכו ושפרו** - אף פעם אל תפרסמו טיוטה ראשונה. תמיד עברו על התוכן ושפרו אותו.`,
            category: 'כתיבת תוכן',
            date: '2025-01-20',
            color: 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)'
        },
        {
            id: '2',
            title: 'למה כל עסק צריך אתר בשנת 2025',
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
            color: 'linear-gradient(135deg, #FF6B7A 0%, #FF8FA3 100%)'
        }
    ];

    // Save default posts
    localStorage.setItem('blogPosts', JSON.stringify(defaultPosts));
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

function formatPostContent(content) {
    // Convert markdown-like syntax to HTML
    return content
        .split('\n\n')
        .map(paragraph => {
            // Headers
            if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                return `<h3>${paragraph.slice(2, -2)}</h3>`;
            }
            // Lists
            if (paragraph.includes('\n- ') || paragraph.startsWith('- ')) {
                const items = paragraph.split('\n').filter(item => item.startsWith('- '));
                return `<ul>${items.map(item => `<li>${item.slice(2)}</li>`).join('')}</ul>`;
            }
            if (paragraph.includes('\n1. ') || paragraph.startsWith('1. ')) {
                const items = paragraph.split('\n').filter(item => /^\d+\. /.test(item));
                return `<ol>${items.map(item => `<li>${item.replace(/^\d+\. /, '')}</li>`).join('')}</ol>`;
            }
            // Bold text
            paragraph = paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            return `<p>${paragraph}</p>`;
        })
        .join('');
}

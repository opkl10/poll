// ========================================
// עומר אוקון - JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initScrollReveal();
    initContactForm();
    loadDynamicContent();
    initAdminButton();
});

// ========================================
// Navbar Scroll Effect
// ========================================
function initNavbar() {
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ========================================
// Mobile Menu Toggle
// ========================================
function initMobileMenu() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close menu when clicking a link
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
            navLinks.classList.remove('active');
            navToggle.classList.remove('active');
        }
    });
}

// ========================================
// Smooth Scroll
// ========================================
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const navbarHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ========================================
// Scroll Reveal Animation
// ========================================
function initScrollReveal() {
    const revealElements = document.querySelectorAll(
        '.service-card, .portfolio-item, .stat, .about-text, .contact-info, .contact-form'
    );

    revealElements.forEach(el => {
        el.classList.add('reveal');
    });

    const revealOnScroll = () => {
        revealElements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if (elementTop < windowHeight - 100) {
                el.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Check on load
}

// ========================================
// Contact Form Handler
// ========================================
function initContactForm() {
    const form = document.getElementById('contactForm');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'שולח...';
        submitBtn.disabled = true;

        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Show success message
        showNotification('ההודעה נשלחה בהצלחה! אחזור אליך בהקדם.', 'success');

        // Reset form
        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// ========================================
// Notification System
// ========================================
function showNotification(message, type = 'success') {
    // Remove existing notification if any
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? 'linear-gradient(135deg, #E63946 0%, #FF6B7A 100%)' : '#dc2626'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        gap: 15px;
        box-shadow: 0 10px 40px rgba(230, 57, 70, 0.3);
        z-index: 10000;
        animation: slideUp 0.3s ease;
    `;

    // Add animation keyframes
    if (!document.getElementById('notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            @keyframes slideUp {
                from { opacity: 0; transform: translate(-50%, 20px); }
                to { opacity: 1; transform: translate(-50%, 0); }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Close button
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideUp 0.3s ease reverse';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// ========================================
// Active Navigation Link
// ========================================
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a:not(.btn-nav)');

    window.addEventListener('scroll', () => {
        let current = '';
        const navbarHeight = document.getElementById('navbar').offsetHeight;

        sections.forEach(section => {
            const sectionTop = section.offsetTop - navbarHeight - 100;
            const sectionHeight = section.offsetHeight;

            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Initialize active link tracking
updateActiveNavLink();

// ========================================
// Load Dynamic Content from localStorage
// ========================================
function loadDynamicContent() {
    loadSiteContent();
    loadServicesContent();
    loadPortfolioContent();
    loadContactContent();
}

function loadSiteContent() {
    const content = localStorage.getItem('siteContent');
    if (!content) return;

    const data = JSON.parse(content);

    // Update Hero section
    const heroH1 = document.querySelector('.hero h1');
    if (heroH1 && data.heroTitle1) {
        heroH1.innerHTML = `${data.heroTitle1}<br><span class="highlight">${data.heroTitle2 || ''}</span>`;
    }

    const heroText = document.querySelector('.hero-text');
    if (heroText && data.heroText) {
        heroText.textContent = data.heroText;
    }

    // Update About section
    const aboutParagraphs = document.querySelectorAll('.about-text p');
    if (aboutParagraphs.length >= 3) {
        if (data.aboutP1) aboutParagraphs[0].textContent = data.aboutP1;
        if (data.aboutP2) aboutParagraphs[1].textContent = data.aboutP2;
        if (data.aboutP3) aboutParagraphs[2].textContent = data.aboutP3;
    }
}

function loadServicesContent() {
    const services = localStorage.getItem('services');
    if (!services) return;

    const data = JSON.parse(services);
    const container = document.querySelector('.services-grid');
    if (!container) return;

    container.innerHTML = data.map(service => `
        <div class="service-card">
            <div class="service-icon">${service.icon}</div>
            <h3>${service.title}</h3>
            <p>${service.description}</p>
        </div>
    `).join('');
}

function loadPortfolioContent() {
    const portfolio = localStorage.getItem('portfolio');
    if (!portfolio) return;

    const data = JSON.parse(portfolio);
    const container = document.querySelector('.portfolio-grid');
    if (!container) return;

    container.innerHTML = data.map(project => `
        <div class="portfolio-item" ${project.link ? `onclick="window.open('${project.link}', '_blank')"` : ''}>
            <div class="portfolio-overlay" style="background: ${project.color}">
                <h3>${project.title}</h3>
                <p>${project.description}</p>
            </div>
        </div>
    `).join('');
}

function loadContactContent() {
    const info = localStorage.getItem('contactInfo');
    if (!info) return;

    const data = JSON.parse(info);

    const contactTitle = document.querySelector('.contact-info h3');
    if (contactTitle && data.title) {
        contactTitle.textContent = data.title;
    }

    const contactText = document.querySelector('.contact-info > p');
    if (contactText && data.text) {
        contactText.textContent = data.text;
    }

    const contactItems = document.querySelectorAll('.contact-item span:last-child');
    if (contactItems.length >= 2) {
        if (data.email) contactItems[0].textContent = data.email;
        if (data.phone) contactItems[1].textContent = data.phone;
    }
}

// ========================================
// Admin Button (only for logged-in admins)
// ========================================
function initAdminButton() {
    // Check if user is logged in as admin
    if (typeof isAdmin === 'function' && isAdmin()) {
        const navLinks = document.getElementById('navLinks');
        if (navLinks) {
            // Add admin link before the last item (contact button)
            const adminLi = document.createElement('li');
            adminLi.innerHTML = '<a href="admin.html" class="admin-link">ניהול</a>';

            // Insert before the contact button
            const contactLi = navLinks.querySelector('li:last-child');
            navLinks.insertBefore(adminLi, contactLi);
        }
    }
}

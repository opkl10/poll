// ========================================
// עומר אוקון - JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Firebase if available
    if (typeof initFirebase === 'function') {
        initFirebase();
    }

    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initScrollReveal();
    initContactForm();
    await loadDynamicContent();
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
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'שולח...';
        submitBtn.disabled = true;

        // Check if EmailJS is configured
        const settings = localStorage.getItem('siteSettings');
        let emailSent = false;

        if (settings) {
            const config = JSON.parse(settings);
            if (config.emailjsPublicKey && config.emailjsServiceId && config.emailjsTemplateId) {
                try {
                    // Load EmailJS if not loaded
                    if (!window.emailjs) {
                        await loadEmailJS();
                    }

                    emailjs.init(config.emailjsPublicKey);

                    await emailjs.send(config.emailjsServiceId, config.emailjsTemplateId, {
                        from_name: data.name,
                        from_email: data.email,
                        phone: data.phone || 'לא צוין',
                        message: data.message
                    });

                    emailSent = true;
                } catch (error) {
                    console.error('EmailJS Error:', error);
                }
            }
        }

        // Show success message
        if (emailSent) {
            showNotification('ההודעה נשלחה בהצלחה! אחזור אליך בהקדם.', 'success');
        } else {
            showNotification('ההודעה התקבלה! (הגדר EmailJS בפאנל הניהול לקבלת מיילים)', 'success');
        }

        // Reset form
        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

// Load EmailJS script dynamically
function loadEmailJS() {
    return new Promise((resolve, reject) => {
        if (window.emailjs) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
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
// Load Dynamic Content from Firebase/localStorage
// ========================================
async function loadDynamicContent() {
    await loadLogo();
    await loadSiteContent();
    await loadServicesContent();
    await loadPortfolioContent();
    await loadPricingContent();
    await loadTestimonialsContent();
    await loadContactContent();
    await loadButtonSettings();
}

async function loadLogo() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('siteSettings', null);
    } else {
        const settings = localStorage.getItem('siteSettings');
        data = settings ? JSON.parse(settings) : null;
    }

    if (!data) return;

    const logo = document.querySelector('.logo');
    if (!logo) return;

    if (data.logoType === 'image' && data.logoImage) {
        const scale = data.logoImageScale || 100;
        logo.innerHTML = `<img src="${data.logoImage}" alt="לוגו" class="logo-img" style="transform: scale(${scale / 100})">`;
        logo.classList.add('logo-image');
    } else if (data.logoText) {
        logo.textContent = data.logoText;
        logo.classList.remove('logo-image');
        if (data.logoTextSize) {
            logo.style.fontSize = data.logoTextSize + 'px';
        }
    }

    // Apply custom colors
    if (data.primaryColor || data.secondaryColor || data.darkColor) {
        applyCustomColors(data);
    }
}

function applyCustomColors(data) {
    const root = document.documentElement;

    if (data.primaryColor) {
        root.style.setProperty('--primary', data.primaryColor);
        // Calculate lighter version
        root.style.setProperty('--primary-dark', adjustColor(data.primaryColor, -20));
    }

    if (data.secondaryColor) {
        root.style.setProperty('--primary-light', data.secondaryColor);
        root.style.setProperty('--accent', data.secondaryColor);
    }

    if (data.darkColor) {
        root.style.setProperty('--dark', data.darkColor);
    }

    // Update gradient
    if (data.primaryColor && data.secondaryColor) {
        root.style.setProperty('--gradient', `linear-gradient(135deg, ${data.primaryColor} 0%, ${data.secondaryColor} 100%)`);
    }
}

function adjustColor(color, amount) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

async function loadSiteContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('siteContent', null);
    } else {
        const content = localStorage.getItem('siteContent');
        data = content ? JSON.parse(content) : null;
    }

    if (!data) return;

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

async function loadServicesContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('services', null);
    } else {
        const services = localStorage.getItem('services');
        data = services ? JSON.parse(services) : null;
    }

    if (!data) return;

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

async function loadPortfolioContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('portfolio', null);
    } else {
        const portfolio = localStorage.getItem('portfolio');
        data = portfolio ? JSON.parse(portfolio) : null;
    }

    if (!data) return;

    const container = document.querySelector('.portfolio-grid');
    if (!container) return;

    container.innerHTML = data.map(project => `
        <div class="portfolio-item" ${project.link ? `onclick="window.open('${project.link}', '_blank')"` : ''}>
            ${project.image ?
                `<div class="portfolio-item-bg" style="background-image: url('${project.image}')"></div>` :
                `<div class="portfolio-item-bg" style="background: ${project.color}"></div>`
            }
            <div class="portfolio-overlay">
                <h3>${project.title}</h3>
                <p>${project.description}</p>
            </div>
        </div>
    `).join('');
}

async function loadPricingContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('pricing', null);
    } else {
        const pricing = localStorage.getItem('pricing');
        data = pricing ? JSON.parse(pricing) : null;
    }

    if (!data) return;

    const container = document.getElementById('pricingGrid');
    if (!container) return;

    // Get button text from settings
    let settings;
    if (typeof loadData === 'function') {
        settings = await loadData('siteSettings', null);
    } else {
        const settingsStr = localStorage.getItem('siteSettings');
        settings = settingsStr ? JSON.parse(settingsStr) : null;
    }
    const pricingBtnText = settings?.pricingBtn || 'צור קשר';

    container.innerHTML = data.map(item => `
        <div class="pricing-card ${item.featured ? 'featured' : ''}">
            ${item.featured ? '<span class="pricing-badge">מומלץ</span>' : ''}
            <h3>${item.title}</h3>
            <div class="pricing-price">${item.price}</div>
            <ul class="pricing-features">
                ${item.features.map(f => `<li>${f}</li>`).join('')}
            </ul>
            <a href="#contact" class="btn ${item.featured ? 'btn-primary' : 'btn-secondary'}">${pricingBtnText}</a>
        </div>
    `).join('');
}

async function loadTestimonialsContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('testimonials', null);
    } else {
        const testimonials = localStorage.getItem('testimonials');
        data = testimonials ? JSON.parse(testimonials) : null;
    }

    if (!data) return;

    const container = document.getElementById('testimonialsGrid');
    if (!container) return;

    container.innerHTML = data.map(item => `
        <div class="testimonial-card">
            <div class="testimonial-content">
                <p>"${item.content}"</p>
            </div>
            <div class="testimonial-author">
                <div class="testimonial-avatar">👤</div>
                <div class="testimonial-info">
                    <h4>${item.name}</h4>
                    <span>${item.role}</span>
                </div>
            </div>
            <div class="testimonial-rating">${'⭐'.repeat(item.rating)}</div>
        </div>
    `).join('');
}

async function loadContactContent() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('contactInfo', null);
    } else {
        const info = localStorage.getItem('contactInfo');
        data = info ? JSON.parse(info) : null;
    }

    if (!data) return;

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

async function loadButtonSettings() {
    let data;
    if (typeof loadData === 'function') {
        data = await loadData('siteSettings', null);
    } else {
        const settings = localStorage.getItem('siteSettings');
        data = settings ? JSON.parse(settings) : null;
    }

    if (!data) return;

    // Hero buttons
    const heroButtons = document.querySelectorAll('.hero-buttons .btn');
    if (heroButtons.length >= 2) {
        if (data.heroPrimaryBtn) heroButtons[0].textContent = data.heroPrimaryBtn;
        if (data.heroSecondaryBtn) heroButtons[1].textContent = data.heroSecondaryBtn;
    }

    // Nav contact button
    const navContactBtn = document.querySelector('.btn-nav');
    if (navContactBtn && data.navContactBtn) {
        navContactBtn.textContent = data.navContactBtn;
    }

    // Pricing buttons
    const pricingButtons = document.querySelectorAll('.pricing-card .btn');
    if (data.pricingBtn) {
        pricingButtons.forEach(btn => {
            btn.textContent = data.pricingBtn;
        });
    }

    // Contact form submit button
    const contactSubmitBtn = document.querySelector('#contactForm button[type="submit"]');
    if (contactSubmitBtn && data.contactSubmitBtn) {
        contactSubmitBtn.textContent = data.contactSubmitBtn;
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
